-- Atualizar valores de comissão do sistema de afiliados
-- Bônus de indicação: 100 Kz por nova assinatura
-- Comissão mensal: 100 Kz por mês por indicado ativo

-- Remover triggers antigos se existirem
DROP TRIGGER IF EXISTS affiliate_referral_bonus_trigger ON affiliate_referrals;
DROP TRIGGER IF EXISTS affiliate_subscription_bonus_trigger ON subscriptions;
DROP TRIGGER IF EXISTS affiliate_monthly_commission_trigger ON subscriptions;

-- Remover funções antigas se existirem
DROP FUNCTION IF EXISTS calculate_referral_bonus();
DROP FUNCTION IF EXISTS calculate_subscription_bonus();
DROP FUNCTION IF EXISTS calculate_monthly_commission();

-- Função para calcular bônus de nova assinatura (100 Kz)
CREATE OR REPLACE FUNCTION calculate_subscription_bonus()
RETURNS TRIGGER AS $$
BEGIN
    -- Verificar se é uma nova assinatura ativa
    IF NEW.status = 'active' AND (OLD IS NULL OR OLD.status != 'active') THEN
        -- Verificar se o usuário foi indicado por um afiliado
        INSERT INTO affiliate_earnings (
            affiliate_id,
            referral_id,
            amount,
            earning_type,
            description,
            created_at
        )
        SELECT 
            ar.affiliate_id,
            ar.id,
            100.00, -- 100 Kz por nova assinatura
            'referral_bonus',
            'Bônus por nova assinatura ativada',
            NOW()
        FROM affiliate_referrals ar
        WHERE ar.referred_user_id = NEW.user_id
        AND NOT EXISTS (
            -- Evitar duplicar bônus para o mesmo usuário
            SELECT 1 FROM affiliate_earnings ae 
            WHERE ae.referral_id = ar.id 
            AND ae.earning_type = 'referral_bonus'
        );
        
        -- Atualizar status do referral para 'converted'
        UPDATE affiliate_referrals 
        SET status = 'converted', converted_at = NOW()
        WHERE referred_user_id = NEW.user_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para calcular comissão mensal recorrente (100 Kz)
CREATE OR REPLACE FUNCTION calculate_monthly_commission()
RETURNS TRIGGER AS $$
BEGIN
    -- Verificar se é uma renovação mensal de assinatura ativa
    IF NEW.status = 'active' AND NEW.data_vencimento > OLD.data_vencimento THEN
        -- Adicionar comissão mensal para afiliados
        INSERT INTO affiliate_earnings (
            affiliate_id,
            referral_id,
            amount,
            earning_type,
            description,
            created_at
        )
        SELECT 
            ar.affiliate_id,
            ar.id,
            100.00, -- 100 Kz por mês
            'monthly_commission',
            'Comissão mensal recorrente',
            NOW()
        FROM affiliate_referrals ar
        WHERE ar.referred_user_id = NEW.user_id
        AND ar.status = 'converted';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger para bônus de nova assinatura
CREATE TRIGGER affiliate_subscription_bonus_trigger
    AFTER INSERT OR UPDATE ON subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION calculate_subscription_bonus();

-- Criar trigger para comissão mensal recorrente
CREATE TRIGGER affiliate_monthly_commission_trigger
    AFTER UPDATE ON subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION calculate_monthly_commission();

-- Função para processar comissões mensais (pode ser executada via cron job)
CREATE OR REPLACE FUNCTION process_monthly_affiliate_commissions()
RETURNS INTEGER AS $$
DECLARE
    processed_count INTEGER := 0;
BEGIN
    -- Processar comissões mensais para todas as assinaturas ativas
    INSERT INTO affiliate_earnings (
        affiliate_id,
        referral_id,
        amount,
        earning_type,
        description,
        created_at
    )
    SELECT 
        ar.affiliate_id,
        ar.id,
        100.00, -- 100 Kz por mês
        'monthly_commission',
        'Comissão mensal automática - ' || TO_CHAR(NOW(), 'MM/YYYY'),
        NOW()
    FROM affiliate_referrals ar
    JOIN subscriptions s ON s.user_id = ar.referred_user_id
    WHERE ar.status = 'converted'
    AND s.status = 'active'
    AND s.data_vencimento > NOW()
    AND NOT EXISTS (
        -- Evitar duplicar comissão do mesmo mês
        SELECT 1 FROM affiliate_earnings ae 
        WHERE ae.referral_id = ar.id 
        AND ae.earning_type = 'monthly_commission'
        AND DATE_TRUNC('month', ae.created_at) = DATE_TRUNC('month', NOW())
    );
    
    GET DIAGNOSTICS processed_count = ROW_COUNT;
    RETURN processed_count;
END;
$$ LANGUAGE plpgsql;

-- Atualizar view de resumo de comissões
DROP VIEW IF EXISTS affiliate_commission_summary;
CREATE VIEW affiliate_commission_summary AS
SELECT 
    a.user_id,
    a.referral_code,
    COUNT(DISTINCT ar.id) as total_referrals,
    COUNT(DISTINCT CASE WHEN ar.status = 'converted' THEN ar.id END) as converted_referrals,
    COALESCE(SUM(CASE WHEN ae.earning_type = 'referral_bonus' THEN ae.amount ELSE 0 END), 0) as referral_bonuses,
    COALESCE(SUM(CASE WHEN ae.earning_type = 'monthly_commission' THEN ae.amount ELSE 0 END), 0) as monthly_commissions,
    COALESCE(SUM(ae.amount), 0) as total_earnings,
    COUNT(DISTINCT CASE WHEN ae.created_at >= DATE_TRUNC('month', NOW()) THEN ae.id END) as current_month_earnings_count,
    COALESCE(SUM(CASE WHEN ae.created_at >= DATE_TRUNC('month', NOW()) THEN ae.amount ELSE 0 END), 0) as current_month_earnings
FROM affiliates a
LEFT JOIN affiliate_referrals ar ON a.id = ar.affiliate_id
LEFT JOIN affiliate_earnings ae ON ar.id = ae.referral_id
GROUP BY a.user_id, a.referral_code, a.id;

-- Comentário sobre os valores atualizados
COMMENT ON FUNCTION calculate_subscription_bonus() IS 'Calcula bônus de 100 Kz por nova assinatura ativada';
COMMENT ON FUNCTION calculate_monthly_commission() IS 'Calcula comissão mensal recorrente de 100 Kz por indicado ativo';
COMMENT ON FUNCTION process_monthly_affiliate_commissions() IS 'Processa comissões mensais automáticas de 100 Kz por indicado ativo';

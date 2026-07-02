-- Corrigir triggers de comissão de afiliados
-- Remove triggers incorretos e cria estrutura adequada

-- Remover triggers existentes se houver erro
DROP TRIGGER IF EXISTS update_commission_summary_trigger ON affiliate_commission_summary;

-- Criar view de resumo de comissões (não tabela)
DROP VIEW IF EXISTS affiliate_commission_summary;
CREATE VIEW affiliate_commission_summary AS
SELECT 
    ae.affiliate_id,
    ae.user_id,
    COUNT(DISTINCT ae.referral_id) as total_referrals,
    SUM(ae.amount) as total_earnings,
    SUM(CASE WHEN ae.earning_type = 'referral_bonus' THEN ae.amount ELSE 0 END) as referral_bonuses,
    SUM(CASE WHEN ae.earning_type = 'monthly_commission' THEN ae.amount ELSE 0 END) as monthly_commissions,
    SUM(CASE WHEN ae.earning_type = 'conversion_bonus' THEN ae.amount ELSE 0 END) as conversion_bonuses,
    DATE_TRUNC('month', ae.created_at) as month_year
FROM affiliate_earnings ae
GROUP BY ae.affiliate_id, ae.user_id, DATE_TRUNC('month', ae.created_at);

-- Função para calcular comissão de indicação
CREATE OR REPLACE FUNCTION calculate_referral_commission()
RETURNS TRIGGER AS $$
BEGIN
    -- Bônus de indicação (50 AOA por nova indicação)
    INSERT INTO affiliate_earnings (
        affiliate_id,
        user_id,
        referral_id,
        earning_type,
        amount,
        description,
        created_at
    )
    SELECT 
        a.id,
        a.user_id,
        NEW.id,
        'referral_bonus',
        50.00,
        'Bônus por nova indicação: ' || NEW.referred_user_email,
        NOW()
    FROM affiliates a
    WHERE a.referral_code = NEW.referral_code;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para calcular comissão de conversão
CREATE OR REPLACE FUNCTION calculate_conversion_commission()
RETURNS TRIGGER AS $$
BEGIN
    -- Verificar se mudou para status 'converted'
    IF OLD.status != 'converted' AND NEW.status = 'converted' THEN
        -- Bônus de conversão (100 AOA por conversão)
        INSERT INTO affiliate_earnings (
            affiliate_id,
            user_id,
            referral_id,
            earning_type,
            amount,
            description,
            created_at
        )
        SELECT 
            a.id,
            a.user_id,
            NEW.id,
            'conversion_bonus',
            100.00,
            'Bônus por conversão: ' || NEW.referred_user_email,
            NOW()
        FROM affiliates a
        WHERE a.referral_code = NEW.referral_code;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers nas tabelas corretas
DROP TRIGGER IF EXISTS referral_commission_trigger ON affiliate_referrals;
CREATE TRIGGER referral_commission_trigger
    AFTER INSERT ON affiliate_referrals
    FOR EACH ROW
    EXECUTE FUNCTION calculate_referral_commission();

DROP TRIGGER IF EXISTS conversion_commission_trigger ON affiliate_referrals;
CREATE TRIGGER conversion_commission_trigger
    AFTER UPDATE ON affiliate_referrals
    FOR EACH ROW
    EXECUTE FUNCTION calculate_conversion_commission();

-- Função para comissão mensal (executar manualmente ou via cron)
CREATE OR REPLACE FUNCTION calculate_monthly_commissions()
RETURNS void AS $$
DECLARE
    affiliate_record RECORD;
    active_referrals INTEGER;
    commission_amount DECIMAL(10,2);
BEGIN
    -- Para cada afiliado ativo
    FOR affiliate_record IN 
        SELECT DISTINCT a.id, a.user_id, a.referral_code
        FROM affiliates a
        WHERE a.status = 'active'
    LOOP
        -- Contar indicações ativas (convertidas)
        SELECT COUNT(*)
        INTO active_referrals
        FROM affiliate_referrals ar
        WHERE ar.referral_code = affiliate_record.referral_code
        AND ar.status = 'converted';
        
        -- Calcular comissão (10 AOA por indicação ativa)
        commission_amount := active_referrals * 10.00;
        
        -- Inserir comissão mensal se houver valor
        IF commission_amount > 0 THEN
            INSERT INTO affiliate_earnings (
                affiliate_id,
                user_id,
                earning_type,
                amount,
                description,
                created_at
            ) VALUES (
                affiliate_record.id,
                affiliate_record.user_id,
                'monthly_commission',
                commission_amount,
                'Comissão mensal - ' || active_referrals || ' indicações ativas',
                NOW()
            );
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Comentário: Para executar comissões mensais, use:
-- SELECT calculate_monthly_commissions();

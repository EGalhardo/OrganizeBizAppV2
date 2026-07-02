-- Updated Affiliate Commission Setup Script
-- Bônus só é pago quando usuário se cadastra E assina um plano

-- Drop existing objects if they exist
DROP VIEW IF EXISTS affiliate_commission_summary;
DROP FUNCTION IF EXISTS calculate_referral_bonus(UUID);
DROP FUNCTION IF EXISTS calculate_conversion_bonus(UUID);
DROP FUNCTION IF EXISTS process_monthly_commissions();
DROP FUNCTION IF EXISTS trigger_referral_bonus();
DROP FUNCTION IF EXISTS trigger_conversion_bonus();
DROP FUNCTION IF EXISTS trigger_subscription_bonus();

-- Removendo triggers antigos que pagavam apenas no cadastro
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'affiliate_referrals') THEN
        DROP TRIGGER IF EXISTS after_referral_insert ON affiliate_referrals;
        DROP TRIGGER IF EXISTS after_referral_status_update ON affiliate_referrals;
    END IF;
END $$;

-- Create affiliate commission summary view
CREATE VIEW affiliate_commission_summary AS
SELECT 
    ae.affiliate_id,
    COUNT(DISTINCT ar.id) as total_referrals,
    COUNT(DISTINCT CASE WHEN ar.status = 'converted' THEN ar.id END) as converted_referrals,
    COALESCE(SUM(ae.amount), 0) as total_earnings,
    COALESCE(SUM(CASE WHEN ae.earning_type = 'referral_bonus' THEN ae.amount ELSE 0 END), 0) as referral_bonuses,
    COALESCE(SUM(CASE WHEN ae.earning_type = 'conversion_bonus' THEN ae.amount ELSE 0 END), 0) as conversion_bonuses,
    COALESCE(SUM(CASE WHEN ae.earning_type = 'monthly_commission' THEN ae.amount ELSE 0 END), 0) as monthly_commissions,
    MAX(ae.created_at) as last_earning_date
FROM affiliates a
LEFT JOIN affiliate_referrals ar ON a.id = ar.affiliate_id
LEFT JOIN affiliate_earnings ae ON a.id = ae.affiliate_id
GROUP BY ae.affiliate_id;

-- Nova função que só paga bônus quando há assinatura ativa
CREATE OR REPLACE FUNCTION calculate_subscription_bonus(user_id UUID, subscription_id UUID)
RETURNS VOID AS $$
DECLARE
    affiliate_user_id UUID;
    referral_record RECORD;
    bonus_amount DECIMAL(10,2) := 50.00; -- 50 AOA bonus per subscription
BEGIN
    -- Verificar se este usuário foi indicado por alguém
    SELECT ar.*, ar.affiliate_id INTO referral_record
    FROM affiliate_referrals ar
    WHERE ar.referred_user_id = user_id
    AND ar.status = 'pending';
    
    IF referral_record.affiliate_id IS NOT NULL THEN
        -- Atualizar status da indicação para convertido
        UPDATE affiliate_referrals 
        SET status = 'converted', 
            converted_at = NOW()
        WHERE id = referral_record.id;
        
        -- Inserir bônus de indicação
        INSERT INTO affiliate_earnings (
            affiliate_id,
            referral_id,
            amount,
            earning_type,
            description,
            status,
            metadata
        ) VALUES (
            referral_record.affiliate_id,
            referral_record.id,
            bonus_amount,
            'referral_bonus',
            'Bônus por indicação com assinatura ativa',
            'confirmed',
            jsonb_build_object('subscription_id', subscription_id, 'user_id', user_id)
        );
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate conversion bonus (called when referral converts to paid user)
CREATE OR REPLACE FUNCTION calculate_conversion_bonus(referral_id UUID)
RETURNS VOID AS $$
DECLARE
    affiliate_user_id UUID;
    conversion_bonus DECIMAL(10,2) := 200.00; -- 200 AOA bonus per conversion
BEGIN
    -- Get the affiliate who made this referral
    SELECT affiliate_id INTO affiliate_user_id
    FROM affiliate_referrals 
    WHERE id = referral_id;
    
    IF affiliate_user_id IS NOT NULL THEN
        -- Insert conversion bonus
        INSERT INTO affiliate_earnings (
            affiliate_id,
            referral_id,
            amount,
            earning_type,
            description,
            status
        ) VALUES (
            affiliate_user_id,
            referral_id,
            conversion_bonus,
            'conversion_bonus',
            'Bônus por conversão de indicado',
            'confirmed'
        );
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to process monthly commissions (to be called monthly via cron job)
CREATE OR REPLACE FUNCTION process_monthly_commissions()
RETURNS VOID AS $$
DECLARE
    affiliate_record RECORD;
    monthly_commission DECIMAL(10,2);
BEGIN
    -- Loop through all active affiliates
    FOR affiliate_record IN 
        SELECT DISTINCT a.id as affiliate_id
        FROM affiliates a
        INNER JOIN affiliate_referrals ar ON a.id = ar.affiliate_id
        WHERE ar.status = 'converted'
    LOOP
        -- Calculate 5% monthly commission based on active referrals
        SELECT COUNT(*) * 25.00 INTO monthly_commission -- 25 AOA per active referral per month
        FROM affiliate_referrals ar
        INNER JOIN subscriptions s ON ar.referred_user_id = s.user_id
        WHERE ar.affiliate_id = affiliate_record.affiliate_id 
        AND ar.status = 'converted'
        AND s.status = 'active'; -- Só conta indicados com assinatura ativa
        
        IF monthly_commission > 0 THEN
            -- Insert monthly commission
            INSERT INTO affiliate_earnings (
                affiliate_id,
                amount,
                earning_type,
                description,
                status
            ) VALUES (
                affiliate_record.affiliate_id,
                monthly_commission,
                'monthly_commission',
                'Comissão mensal recorrente',
                'confirmed'
            );
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Novo trigger function para assinaturas
CREATE OR REPLACE FUNCTION trigger_subscription_bonus()
RETURNS TRIGGER AS $$
BEGIN
    -- Calcular bônus quando nova assinatura é criada e está ativa
    IF NEW.status = 'active' THEN
        PERFORM calculate_subscription_bonus(NEW.user_id, NEW.id);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger na tabela subscriptions em vez de affiliate_referrals
DO $$
BEGIN
    -- Check if subscriptions table exists before creating triggers
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'subscriptions') THEN
        
        -- Drop existing triggers if they exist
        DROP TRIGGER IF EXISTS after_subscription_insert ON subscriptions;
        DROP TRIGGER IF EXISTS after_subscription_update ON subscriptions;
        
        -- Create trigger for new active subscriptions
        CREATE TRIGGER after_subscription_insert
            AFTER INSERT ON subscriptions
            FOR EACH ROW
            EXECUTE FUNCTION trigger_subscription_bonus();
        
        -- Create trigger for subscription status updates
        CREATE TRIGGER after_subscription_update
            AFTER UPDATE ON subscriptions
            FOR EACH ROW
            WHEN (OLD.status != NEW.status AND NEW.status = 'active')
            EXECUTE FUNCTION trigger_subscription_bonus();
            
    END IF;
END $$;

-- Grant necessary permissions
GRANT SELECT ON affiliate_commission_summary TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_subscription_bonus(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_conversion_bonus(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION process_monthly_commissions() TO service_role;

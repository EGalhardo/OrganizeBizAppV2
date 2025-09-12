-- Safe Affiliate Commission Setup Script
-- This script creates views, functions and triggers for automatic commission calculations

-- Drop existing objects if they exist
DROP VIEW IF EXISTS affiliate_commission_summary;
DROP FUNCTION IF EXISTS calculate_referral_bonus(UUID);
DROP FUNCTION IF EXISTS calculate_conversion_bonus(UUID);
DROP FUNCTION IF EXISTS process_monthly_commissions();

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

-- Function to calculate referral bonus (called when someone signs up via referral)
CREATE OR REPLACE FUNCTION calculate_referral_bonus(referral_id UUID)
RETURNS VOID AS $$
DECLARE
    affiliate_user_id UUID;
    bonus_amount DECIMAL(10,2) := 50.00; -- 50 AOA bonus per referral
BEGIN
    -- Get the affiliate who made this referral
    SELECT affiliate_id INTO affiliate_user_id
    FROM affiliate_referrals 
    WHERE id = referral_id;
    
    IF affiliate_user_id IS NOT NULL THEN
        -- Insert referral bonus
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
            bonus_amount,
            'referral_bonus',
            'Bônus por nova indicação',
            'pending'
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
            'pending'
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
        FROM affiliate_referrals 
        WHERE affiliate_id = affiliate_record.affiliate_id 
        AND status = 'converted';
        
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
                'pending'
            );
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Trigger function for new referrals
CREATE OR REPLACE FUNCTION trigger_referral_bonus()
RETURNS TRIGGER AS $$
BEGIN
    -- Calculate referral bonus when new referral is created
    PERFORM calculate_referral_bonus(NEW.id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger function for referral conversions
CREATE OR REPLACE FUNCTION trigger_conversion_bonus()
RETURNS TRIGGER AS $$
BEGIN
    -- Calculate conversion bonus when referral status changes to 'converted'
    IF OLD.status != 'converted' AND NEW.status = 'converted' THEN
        PERFORM calculate_conversion_bonus(NEW.id);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers only if the table exists
DO $$
BEGIN
    -- Check if affiliate_referrals table exists before creating triggers
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'affiliate_referrals') THEN
        
        -- Drop existing triggers if they exist
        DROP TRIGGER IF EXISTS after_referral_insert ON affiliate_referrals;
        DROP TRIGGER IF EXISTS after_referral_status_update ON affiliate_referrals;
        
        -- Create trigger for new referrals
        CREATE TRIGGER after_referral_insert
            AFTER INSERT ON affiliate_referrals
            FOR EACH ROW
            EXECUTE FUNCTION trigger_referral_bonus();
        
        -- Create trigger for referral status updates
        CREATE TRIGGER after_referral_status_update
            AFTER UPDATE ON affiliate_referrals
            FOR EACH ROW
            EXECUTE FUNCTION trigger_conversion_bonus();
            
    END IF;
END $$;

-- Grant necessary permissions
GRANT SELECT ON affiliate_commission_summary TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_referral_bonus(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_conversion_bonus(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION process_monthly_commissions() TO service_role;

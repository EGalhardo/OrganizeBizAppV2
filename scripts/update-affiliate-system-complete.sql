-- Update affiliate system with proper structure and commission automation

-- First, ensure the affiliate tables have the correct structure
ALTER TABLE affiliates 
ADD COLUMN IF NOT EXISTS affiliate_code VARCHAR(20) UNIQUE;

-- Update existing referral_code to affiliate_code if needed
UPDATE affiliates 
SET affiliate_code = referral_code 
WHERE affiliate_code IS NULL AND referral_code IS NOT NULL;

-- Add missing columns to affiliate_referrals if they don't exist
ALTER TABLE affiliate_referrals 
ADD COLUMN IF NOT EXISTS affiliate_code VARCHAR(20),
ADD COLUMN IF NOT EXISTS commission_earned DECIMAL(10,2) DEFAULT 0.00;

-- Create function to automatically process affiliate commissions
CREATE OR REPLACE FUNCTION process_affiliate_commission()
RETURNS TRIGGER AS $$
DECLARE
    affiliate_record RECORD;
    commission_amount DECIMAL(10,2);
    subscription_value DECIMAL(10,2);
BEGIN
    -- Get subscription value (assuming 5000 AOA monthly subscription)
    subscription_value := 5000.00;
    
    -- Calculate 10% commission
    commission_amount := subscription_value * 0.10;
    
    -- Get affiliate information
    SELECT * INTO affiliate_record 
    FROM affiliates 
    WHERE id = NEW.affiliate_id;
    
    IF affiliate_record.id IS NOT NULL THEN
        -- Create commission record
        INSERT INTO affiliate_earnings (
            affiliate_id,
            referral_id,
            earning_type,
            amount,
            description,
            status,
            earned_date
        ) VALUES (
            NEW.affiliate_id,
            NEW.id,
            'monthly_commission',
            commission_amount,
            'Comissão mensal por assinatura ativa',
            'pending',
            NOW()
        );
        
        -- Update affiliate totals
        UPDATE affiliates 
        SET 
            total_earnings = total_earnings + commission_amount,
            updated_at = NOW()
        WHERE id = NEW.affiliate_id;
        
        -- Update referral with commission earned
        UPDATE affiliate_referrals 
        SET commission_earned = commission_earned + commission_amount
        WHERE id = NEW.id;
        
        RAISE NOTICE 'Commission processed: % AOA for affiliate %', commission_amount, affiliate_record.affiliate_code;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic commission processing when referral status changes to 'converted'
DROP TRIGGER IF EXISTS trigger_process_affiliate_commission ON affiliate_referrals;
CREATE TRIGGER trigger_process_affiliate_commission
    AFTER UPDATE OF status ON affiliate_referrals
    FOR EACH ROW
    WHEN (NEW.status = 'converted' AND OLD.status != 'converted')
    EXECUTE FUNCTION process_affiliate_commission();

-- Create function to generate unique affiliate codes
CREATE OR REPLACE FUNCTION generate_affiliate_code(user_id_param UUID)
RETURNS VARCHAR(20) AS $$
DECLARE
    code VARCHAR(20);
    counter INTEGER := 0;
BEGIN
    -- Generate base code from user ID
    code := 'REF' || UPPER(SUBSTRING(user_id_param::text, 1, 8));
    
    -- Ensure uniqueness
    WHILE EXISTS (SELECT 1 FROM affiliates WHERE affiliate_code = code) LOOP
        counter := counter + 1;
        code := 'REF' || UPPER(SUBSTRING(user_id_param::text, 1, 6)) || LPAD(counter::text, 2, '0');
    END LOOP;
    
    RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Create function to validate affiliate codes
CREATE OR REPLACE FUNCTION validate_affiliate_code(code VARCHAR(20))
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM affiliates 
        WHERE affiliate_code = code 
        AND status = 'active'
    );
END;
$$ LANGUAGE plpgsql;

-- Update RLS policies to use affiliate_code instead of referral_code
DROP POLICY IF EXISTS "Users can view affiliate by code" ON affiliates;
CREATE POLICY "Users can view affiliate by code" ON affiliates
    FOR SELECT USING (
        auth.uid() = user_id OR 
        affiliate_code IN (
            SELECT affiliate_code FROM affiliate_referrals 
            WHERE referred_user_id = auth.uid()
        )
    );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_affiliates_affiliate_code ON affiliates(affiliate_code);
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_affiliate_code ON affiliate_referrals(affiliate_code);
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_status ON affiliate_referrals(status);
CREATE INDEX IF NOT EXISTS idx_affiliate_earnings_status ON affiliate_earnings(status);

-- Insert sample commission types for reference
INSERT INTO affiliate_earnings (affiliate_id, earning_type, amount, description, status, earned_date)
SELECT 
    id as affiliate_id,
    'signup_bonus' as earning_type,
    50.00 as amount,
    'Bónus por novo registo' as description,
    'pending' as status,
    NOW() as earned_date
FROM affiliates 
WHERE NOT EXISTS (
    SELECT 1 FROM affiliate_earnings 
    WHERE affiliate_id = affiliates.id 
    AND earning_type = 'signup_bonus'
)
LIMIT 0; -- Don't actually insert, just show structure

COMMENT ON FUNCTION process_affiliate_commission() IS 'Automatically processes affiliate commissions when referrals convert to paid subscriptions';
COMMENT ON FUNCTION generate_affiliate_code(UUID) IS 'Generates unique affiliate codes for new affiliates';
COMMENT ON FUNCTION validate_affiliate_code(VARCHAR) IS 'Validates if an affiliate code exists and is active';

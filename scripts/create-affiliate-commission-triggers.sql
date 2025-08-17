-- Create functions and triggers for automatic commission calculations

-- Function to calculate and create affiliate earnings
CREATE OR REPLACE FUNCTION calculate_affiliate_commission()
RETURNS TRIGGER AS $$
DECLARE
    affiliate_record RECORD;
    commission_amount DECIMAL(10,2);
    earning_description TEXT;
BEGIN
    -- Only process if this is a new subscription or status change to active/converted
    IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.status != NEW.status) THEN
        
        -- Get affiliate information
        SELECT * INTO affiliate_record 
        FROM affiliates 
        WHERE id = NEW.affiliate_id AND status = 'active';
        
        -- Exit if no active affiliate found
        IF NOT FOUND THEN
            RETURN NEW;
        END IF;
        
        -- Calculate commission based on referral status
        CASE NEW.status
            WHEN 'active' THEN
                -- Referral bonus when user becomes active (first time)
                IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.status = 'pending') THEN
                    commission_amount := 100.00; -- 100 Kz referral bonus
                    earning_description := 'Bônus de indicação - novo usuário ativo';
                    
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
                        'referral_bonus',
                        commission_amount,
                        earning_description,
                        'pending',
                        NOW()
                    );
                END IF;
                
            WHEN 'converted' THEN
                -- Conversion bonus when user makes first payment
                IF TG_OP = 'UPDATE' AND OLD.status != 'converted' THEN
                    commission_amount := 150.00; -- 150 Kz conversion bonus
                    earning_description := 'Bônus de conversão - primeira assinatura paga';
                    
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
                        'conversion_bonus',
                        commission_amount,
                        earning_description,
                        'pending',
                        NOW()
                    );
                    
                    -- Update conversion date
                    NEW.conversion_date := NOW();
                    
                    -- Also update subscription value if provided
                    IF NEW.subscription_value IS NULL THEN
                        NEW.subscription_value := 1000.00; -- Default subscription value
                    END IF;
                END IF;
        END CASE;
        
        -- Update affiliate totals
        UPDATE affiliates 
        SET 
            total_referrals = (
                SELECT COUNT(*) 
                FROM affiliate_referrals 
                WHERE affiliate_id = affiliate_record.id
            ),
            total_earnings = (
                SELECT COALESCE(SUM(amount), 0) 
                FROM affiliate_earnings 
                WHERE affiliate_id = affiliate_record.id
            ),
            updated_at = NOW()
        WHERE id = affiliate_record.id;
        
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Enhanced function to generate monthly recurring commissions with automatic payment processing
CREATE OR REPLACE FUNCTION generate_monthly_commissions()
RETURNS void AS $$
DECLARE
    referral_record RECORD;
    affiliate_record RECORD;
    commission_amount DECIMAL(10,2);
    current_month DATE;
    earning_description TEXT;
BEGIN
    -- Get first day of current month
    current_month := DATE_TRUNC('month', CURRENT_DATE);
    
    -- Loop through all converted referrals that should generate monthly commissions
    FOR referral_record IN 
        SELECT ar.*, a.commission_rate
        FROM affiliate_referrals ar
        JOIN affiliates a ON ar.affiliate_id = a.id
        WHERE ar.status = 'converted' 
        AND ar.conversion_date IS NOT NULL
        AND a.status = 'active'
    LOOP
        -- Check if commission for this month already exists
        IF NOT EXISTS (
            SELECT 1 FROM affiliate_earnings 
            WHERE affiliate_id = referral_record.affiliate_id 
            AND referral_id = referral_record.id
            AND earning_type = 'monthly_commission'
            AND DATE_TRUNC('month', earned_date) = current_month
        ) THEN
            -- Calculate commission based on subscription value and affiliate's rate
            commission_amount := (COALESCE(referral_record.subscription_value, 1000.00) * referral_record.commission_rate / 100);
            
            -- Ensure minimum commission of 100 Kz
            IF commission_amount < 100.00 THEN
                commission_amount := 100.00;
            END IF;
            
            earning_description := 'Comissão mensal automática - ' || TO_CHAR(current_month, 'MM/YYYY');
            
            -- Create monthly commission earning with automatic payment status
            INSERT INTO affiliate_earnings (
                affiliate_id,
                referral_id,
                earning_type,
                amount,
                description,
                status,
                earned_date,
                paid_date
            ) VALUES (
                referral_record.affiliate_id,
                referral_record.id,
                'monthly_commission',
                commission_amount,
                earning_description,
                'paid', -- Automatically mark as paid for monthly commissions
                current_month,
                current_month + INTERVAL '1 day' -- Payment processed next day
            );
            
            -- Update affiliate total earnings
            UPDATE affiliates 
            SET 
                total_earnings = (
                    SELECT COALESCE(SUM(amount), 0) 
                    FROM affiliate_earnings 
                    WHERE affiliate_id = referral_record.affiliate_id
                ),
                updated_at = NOW()
            WHERE id = referral_record.affiliate_id;
            
        END IF;
    END LOOP;
    
    RAISE NOTICE 'Monthly commissions generated and paid automatically for %', current_month;
END;
$$ LANGUAGE plpgsql;

-- Function to update affiliate statistics
CREATE OR REPLACE FUNCTION update_affiliate_stats()
RETURNS TRIGGER AS $$
DECLARE
    affiliate_id_to_update UUID;
BEGIN
    -- Determine which affiliate to update
    IF TG_OP = 'DELETE' THEN
        affiliate_id_to_update := OLD.affiliate_id;
    ELSE
        affiliate_id_to_update := NEW.affiliate_id;
    END IF;
    
    -- Update affiliate statistics
    UPDATE affiliates 
    SET 
        total_earnings = (
            SELECT COALESCE(SUM(amount), 0) 
            FROM affiliate_earnings 
            WHERE affiliate_id = affiliate_id_to_update
        ),
        updated_at = NOW()
    WHERE id = affiliate_id_to_update;
    
    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Enhanced function to handle subscription payments with automatic commission processing
CREATE OR REPLACE FUNCTION handle_subscription_payment()
RETURNS TRIGGER AS $$
DECLARE
    referral_record RECORD;
    commission_amount DECIMAL(10,2);
BEGIN
    -- Only process completed payments
    IF NEW.status = 'completed' AND (TG_OP = 'INSERT' OR OLD.status != 'completed') THEN
        
        -- Find referral associated with this subscription payment
        SELECT ar.*, a.commission_rate INTO referral_record
        FROM affiliate_referrals ar
        JOIN affiliates a ON ar.affiliate_id = a.id
        JOIN subscriptions s ON ar.referred_user_id = s.user_id
        WHERE s.id = NEW.subscription_id
        AND ar.status IN ('active', 'pending', 'converted')
        AND a.status = 'active';
        
        -- If referral found, process commission
        IF FOUND THEN
            -- Mark as converted if not already
            IF referral_record.status != 'converted' THEN
                UPDATE affiliate_referrals 
                SET 
                    status = 'converted',
                    conversion_date = NOW(),
                    subscription_value = NEW.amount,
                    updated_at = NOW()
                WHERE id = referral_record.id;
            END IF;
            
            -- Calculate and create automatic commission payment
            commission_amount := (NEW.amount * referral_record.commission_rate / 100);
            
            -- Ensure minimum commission
            IF commission_amount < 100.00 THEN
                commission_amount := 100.00;
            END IF;
            
            -- Create automatic commission earning
            INSERT INTO affiliate_earnings (
                affiliate_id,
                referral_id,
                earning_type,
                amount,
                description,
                status,
                earned_date,
                paid_date
            ) VALUES (
                referral_record.affiliate_id,
                referral_record.id,
                'monthly_commission',
                commission_amount,
                'Comissão automática por pagamento de assinatura - ' || NEW.amount::text || ' AOA',
                'paid', -- Automatically mark as paid
                NOW(),
                NOW() -- Immediate payment processing
            );
            
            -- Update affiliate totals
            UPDATE affiliates 
            SET 
                total_earnings = (
                    SELECT COALESCE(SUM(amount), 0) 
                    FROM affiliate_earnings 
                    WHERE affiliate_id = referral_record.affiliate_id
                ),
                updated_at = NOW()
            WHERE id = referral_record.affiliate_id;
            
            RAISE NOTICE 'Automatic commission of % AOA processed for affiliate %', commission_amount, referral_record.affiliate_id;
        END IF;
        
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to handle pagamento commissions
CREATE OR REPLACE FUNCTION handle_pagamento_commission()
RETURNS TRIGGER AS $$
DECLARE
    referral_record RECORD;
    commission_amount DECIMAL(10,2);
BEGIN
    -- Only process completed payments from clients
    IF NEW.status_pagamento = 'Pago' AND NEW.tipo = 'Cliente' AND 
       (TG_OP = 'INSERT' OR OLD.status_pagamento != 'Pago') THEN
        
        -- Find referral associated with this payment (by user_id)
        SELECT ar.*, a.commission_rate INTO referral_record
        FROM affiliate_referrals ar
        JOIN affiliates a ON ar.affiliate_id = a.id
        WHERE ar.referred_user_id = NEW.usuario_id
        AND ar.status IN ('active', 'converted')
        AND a.status = 'active';
        
        -- If referral found, process commission
        IF FOUND THEN
            -- Calculate commission (10% of payment value)
            commission_amount := (NEW.valor_total * referral_record.commission_rate / 100);
            
            -- Ensure minimum commission
            IF commission_amount < 50.00 THEN
                commission_amount := 50.00;
            END IF;
            
            -- Create automatic commission earning
            INSERT INTO affiliate_earnings (
                affiliate_id,
                referral_id,
                earning_type,
                amount,
                description,
                status,
                earned_date,
                paid_date
            ) VALUES (
                referral_record.affiliate_id,
                referral_record.id,
                'monthly_commission',
                commission_amount,
                'Comissão automática por pagamento - ' || NEW.nome || ' (' || NEW.valor_total::text || ' AOA)',
                'paid', -- Automatically mark as paid
                NOW(),
                NOW() -- Immediate payment processing
            );
            
            -- Update affiliate totals
            UPDATE affiliates 
            SET 
                total_earnings = (
                    SELECT COALESCE(SUM(amount), 0) 
                    FROM affiliate_earnings 
                    WHERE affiliate_id = referral_record.affiliate_id
                ),
                updated_at = NOW()
            WHERE id = referral_record.affiliate_id;
            
            RAISE NOTICE 'Automatic commission of % AOA processed for payment %', commission_amount, NEW.id;
        END IF;
        
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS trigger_affiliate_commission ON affiliate_referrals;
DROP TRIGGER IF EXISTS trigger_update_affiliate_stats ON affiliate_earnings;
DROP TRIGGER IF EXISTS trigger_subscription_payment ON billing_history;
DROP TRIGGER IF EXISTS trigger_pagamento_commission ON pagamentos;

-- Create triggers
CREATE TRIGGER trigger_affiliate_commission
    AFTER INSERT OR UPDATE ON affiliate_referrals
    FOR EACH ROW
    EXECUTE FUNCTION calculate_affiliate_commission();

CREATE TRIGGER trigger_update_affiliate_stats
    AFTER INSERT OR UPDATE OR DELETE ON affiliate_earnings
    FOR EACH ROW
    EXECUTE FUNCTION update_affiliate_stats();

-- Create trigger for subscription payments (if billing_history table exists)
CREATE TRIGGER trigger_subscription_payment
    AFTER INSERT OR UPDATE ON billing_history
    FOR EACH ROW
    EXECUTE FUNCTION handle_subscription_payment();

-- Create trigger for pagamentos table to handle general payment commissions
CREATE TRIGGER trigger_pagamento_commission
    AFTER INSERT OR UPDATE ON pagamentos
    FOR EACH ROW
    EXECUTE FUNCTION handle_pagamento_commission();

-- Create a scheduled job function (to be called by cron or scheduled task)
CREATE OR REPLACE FUNCTION run_monthly_commission_job()
RETURNS void AS $$
BEGIN
    -- Generate monthly commissions
    PERFORM generate_monthly_commissions();
    
    -- Log the execution
    INSERT INTO affiliate_earnings (
        affiliate_id,
        earning_type,
        amount,
        description,
        status,
        earned_date
    ) 
    SELECT 
        id,
        'monthly_commission',
        0,
        'Job executado em ' || NOW()::text,
        'paid',
        NOW()
    FROM affiliates 
    WHERE FALSE; -- This is just for logging, no actual records inserted
    
    RAISE NOTICE 'Monthly commission job completed at %', NOW();
END;
$$ LANGUAGE plpgsql;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_affiliate_earnings_affiliate_date ON affiliate_earnings(affiliate_id, earned_date);
CREATE INDEX IF NOT EXISTS idx_affiliate_earnings_type_status ON affiliate_earnings(earning_type, status);
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_status ON affiliate_referrals(status);
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_conversion ON affiliate_referrals(conversion_date) WHERE conversion_date IS NOT NULL;

-- Insert some sample data for testing (optional)
-- This will be executed only if no affiliate earnings exist
DO $$
BEGIN
    -- Check if we should insert sample data
    IF NOT EXISTS (SELECT 1 FROM affiliate_earnings LIMIT 1) THEN
        -- Insert sample affiliate if none exists
        INSERT INTO affiliates (user_id, referral_code, commission_rate, status)
        SELECT 
            auth.uid(),
            'SAMPLE' || SUBSTRING(gen_random_uuid()::text, 1, 8),
            10.00,
            'active'
        WHERE auth.uid() IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM affiliates WHERE user_id = auth.uid())
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'Sample affiliate data created if needed';
    END IF;
END $$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION generate_monthly_commissions() TO authenticated;
GRANT EXECUTE ON FUNCTION run_monthly_commission_job() TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_affiliate_commission() TO authenticated;
GRANT EXECUTE ON FUNCTION update_affiliate_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION handle_subscription_payment() TO authenticated;
GRANT EXECUTE ON FUNCTION handle_pagamento_commission() TO authenticated;

-- Enhanced view with automatic payment tracking
CREATE OR REPLACE VIEW affiliate_commission_summary AS
SELECT 
    a.id as affiliate_id,
    a.referral_code,
    a.user_id,
    COUNT(ar.id) as total_referrals,
    COUNT(CASE WHEN ar.status = 'active' THEN 1 END) as active_referrals,
    COUNT(CASE WHEN ar.status = 'converted' THEN 1 END) as converted_referrals,
    COALESCE(SUM(ae.amount), 0) as total_earnings,
    COALESCE(SUM(CASE WHEN ae.status = 'paid' THEN ae.amount ELSE 0 END), 0) as paid_earnings,
    COALESCE(SUM(CASE WHEN ae.status = 'pending' THEN ae.amount ELSE 0 END), 0) as pending_earnings,
    COALESCE(SUM(CASE WHEN ae.earning_type = 'referral_bonus' THEN ae.amount ELSE 0 END), 0) as referral_bonuses,
    COALESCE(SUM(CASE WHEN ae.earning_type = 'monthly_commission' THEN ae.amount ELSE 0 END), 0) as monthly_commissions,
    COALESCE(SUM(CASE WHEN ae.earning_type = 'conversion_bonus' THEN ae.amount ELSE 0 END), 0) as conversion_bonuses,
    COUNT(CASE WHEN ae.status = 'paid' AND ae.paid_date >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as recent_payments,
    MAX(ae.paid_date) as last_payment_date,
    a.created_at as affiliate_since,
    a.updated_at as last_updated
FROM affiliates a
LEFT JOIN affiliate_referrals ar ON a.id = ar.affiliate_id
LEFT JOIN affiliate_earnings ae ON a.id = ae.affiliate_id
WHERE a.status = 'active'
GROUP BY a.id, a.referral_code, a.user_id, a.created_at, a.updated_at;

-- Grant access to the view
GRANT SELECT ON affiliate_commission_summary TO authenticated;

-- Create RLS policy for the view
ALTER VIEW affiliate_commission_summary OWNER TO postgres;
CREATE POLICY "Users can view their own commission summary" ON affiliate_commission_summary
    FOR SELECT USING (auth.uid() = user_id);

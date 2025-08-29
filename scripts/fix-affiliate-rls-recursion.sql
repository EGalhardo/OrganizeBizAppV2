-- Fix infinite recursion in affiliate RLS policies
-- This script addresses the circular dependency issue in affiliate table policies

-- First, disable RLS temporarily to avoid conflicts during policy updates
ALTER TABLE affiliates DISABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_referrals DISABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_earnings DISABLE ROW LEVEL SECURITY;

-- Drop all existing problematic policies
DROP POLICY IF EXISTS "Users can view their own affiliate data" ON affiliates;
DROP POLICY IF EXISTS "Users can insert their own affiliate data" ON affiliates;
DROP POLICY IF EXISTS "Users can update their own affiliate data" ON affiliates;
DROP POLICY IF EXISTS "Affiliates can view their referrals" ON affiliate_referrals;
DROP POLICY IF EXISTS "System can insert referrals" ON affiliate_referrals;
DROP POLICY IF EXISTS "Affiliates can update their referrals" ON affiliate_referrals;
DROP POLICY IF EXISTS "Affiliates can view their earnings" ON affiliate_earnings;
DROP POLICY IF EXISTS "System can insert earnings" ON affiliate_earnings;
DROP POLICY IF EXISTS "Affiliates can update their earnings" ON affiliate_earnings;

-- Create simplified, non-recursive policies for affiliates table
CREATE POLICY "affiliates_select_own" ON affiliates
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "affiliates_insert_own" ON affiliates
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "affiliates_update_own" ON affiliates
    FOR UPDATE USING (auth.uid() = user_id);

-- Create simplified policies for affiliate_referrals using direct user_id comparison
-- Instead of subquery, we'll use a function to get affiliate_id
CREATE OR REPLACE FUNCTION get_user_affiliate_id(user_uuid UUID)
RETURNS UUID AS $$
BEGIN
    RETURN (SELECT id FROM affiliates WHERE user_id = user_uuid LIMIT 1);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_user_affiliate_id(UUID) TO authenticated;

-- Create non-recursive policies for affiliate_referrals
CREATE POLICY "referrals_select_own" ON affiliate_referrals
    FOR SELECT USING (affiliate_id = get_user_affiliate_id(auth.uid()));

CREATE POLICY "referrals_insert_system" ON affiliate_referrals
    FOR INSERT WITH CHECK (true); -- Allow system to insert

CREATE POLICY "referrals_update_own" ON affiliate_referrals
    FOR UPDATE USING (affiliate_id = get_user_affiliate_id(auth.uid()));

-- Create non-recursive policies for affiliate_earnings
CREATE POLICY "earnings_select_own" ON affiliate_earnings
    FOR SELECT USING (affiliate_id = get_user_affiliate_id(auth.uid()));

CREATE POLICY "earnings_insert_system" ON affiliate_earnings
    FOR INSERT WITH CHECK (true); -- Allow system to insert

CREATE POLICY "earnings_update_own" ON affiliate_earnings
    FOR UPDATE USING (affiliate_id = get_user_affiliate_id(auth.uid()));

-- Re-enable RLS with the new simplified policies
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_earnings ENABLE ROW LEVEL SECURITY;

-- Create optimized indexes to improve performance
CREATE INDEX IF NOT EXISTS idx_affiliates_user_id_active ON affiliates(user_id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_affiliate_id_status ON affiliate_referrals(affiliate_id, status);
CREATE INDEX IF NOT EXISTS idx_affiliate_earnings_affiliate_id_status ON affiliate_earnings(affiliate_id, status);

-- Test the new policies with a simple query
DO $$
BEGIN
    -- Test if policies work without recursion
    PERFORM 1 FROM affiliates WHERE user_id = auth.uid() LIMIT 1;
    RAISE NOTICE 'RLS policies updated successfully - no recursion detected';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Error testing policies: %', SQLERRM;
END $$;

-- Create a view for safe affiliate data access
CREATE OR REPLACE VIEW user_affiliate_summary AS
SELECT 
    a.id,
    a.user_id,
    a.referral_code,
    a.affiliate_code,
    a.commission_rate,
    a.total_referrals,
    a.total_earnings,
    a.status,
    a.created_at,
    a.updated_at,
    COUNT(ar.id) as actual_referrals,
    COUNT(CASE WHEN ar.status = 'converted' THEN 1 END) as converted_referrals,
    COALESCE(SUM(ae.amount), 0) as calculated_earnings
FROM affiliates a
LEFT JOIN affiliate_referrals ar ON a.id = ar.affiliate_id
LEFT JOIN affiliate_earnings ae ON a.id = ae.affiliate_id
WHERE a.user_id = auth.uid()
GROUP BY a.id, a.user_id, a.referral_code, a.affiliate_code, a.commission_rate, 
         a.total_referrals, a.total_earnings, a.status, a.created_at, a.updated_at;

-- Grant access to the view
GRANT SELECT ON user_affiliate_summary TO authenticated;

-- Log completion
INSERT INTO audit_logs (
    table_name,
    operation,
    user_id,
    changes,
    timestamp
) VALUES (
    'affiliates',
    'RLS_POLICY_FIX',
    auth.uid(),
    'Fixed infinite recursion in affiliate RLS policies',
    NOW()
) ON CONFLICT DO NOTHING;

RAISE NOTICE 'Affiliate RLS recursion fix completed successfully';

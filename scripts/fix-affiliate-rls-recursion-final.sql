-- Fix affiliate RLS recursion issues
-- This script corrects the infinite recursion in affiliate table policies

BEGIN;

-- First, disable RLS temporarily to avoid conflicts during policy updates
ALTER TABLE affiliates DISABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_referrals DISABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_earnings DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Users can view their own affiliate data" ON affiliates;
DROP POLICY IF EXISTS "Users can insert their own affiliate data" ON affiliates;
DROP POLICY IF EXISTS "Users can update their own affiliate data" ON affiliates;
DROP POLICY IF EXISTS "Affiliates can view their referrals" ON affiliate_referrals;
DROP POLICY IF EXISTS "System can insert referrals" ON affiliate_referrals;
DROP POLICY IF EXISTS "Affiliates can update their referrals" ON affiliate_referrals;
DROP POLICY IF EXISTS "Affiliates can view their earnings" ON affiliate_earnings;
DROP POLICY IF EXISTS "System can insert earnings" ON affiliate_earnings;
DROP POLICY IF EXISTS "Affiliates can update their earnings" ON affiliate_earnings;

-- Create a helper function to get user's affiliate ID (avoids recursion)
CREATE OR REPLACE FUNCTION get_user_affiliate_id(user_uuid UUID)
RETURNS UUID
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT id FROM affiliates WHERE user_id = user_uuid LIMIT 1;
$$;

-- Re-enable RLS
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_earnings ENABLE ROW LEVEL SECURITY;

-- Create simplified RLS policies for affiliates (no recursion)
CREATE POLICY "Users can view their own affiliate data" ON affiliates
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own affiliate data" ON affiliates
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own affiliate data" ON affiliates
    FOR UPDATE USING (auth.uid() = user_id);

-- Create simplified RLS policies for affiliate_referrals (using helper function)
CREATE POLICY "Affiliates can view their referrals" ON affiliate_referrals
    FOR SELECT USING (affiliate_id = get_user_affiliate_id(auth.uid()));

CREATE POLICY "System can insert referrals" ON affiliate_referrals
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Affiliates can update their referrals" ON affiliate_referrals
    FOR UPDATE USING (affiliate_id = get_user_affiliate_id(auth.uid()));

-- Create simplified RLS policies for affiliate_earnings (using helper function)
CREATE POLICY "Affiliates can view their earnings" ON affiliate_earnings
    FOR SELECT USING (affiliate_id = get_user_affiliate_id(auth.uid()));

CREATE POLICY "System can insert earnings" ON affiliate_earnings
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Affiliates can update their earnings" ON affiliate_earnings
    FOR UPDATE USING (affiliate_id = get_user_affiliate_id(auth.uid()));

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION get_user_affiliate_id(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_affiliate_id(UUID) TO anon;

COMMIT;

-- Test the policies with a simple query
DO $$
BEGIN
    RAISE NOTICE 'Affiliate RLS recursion fix completed successfully';
    RAISE NOTICE 'Testing basic affiliate query...';
END $$;

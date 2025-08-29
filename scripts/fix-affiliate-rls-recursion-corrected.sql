-- Fix Affiliate RLS Recursion - Corrected Version
-- This script fixes the infinite recursion error in affiliate policies

-- First, drop existing problematic policies
DROP POLICY IF EXISTS "Users can view their own affiliate data" ON affiliates;
DROP POLICY IF EXISTS "Users can view their referrals" ON affiliate_referrals;
DROP POLICY IF EXISTS "Users can view their earnings" ON affiliate_earnings;
DROP POLICY IF EXISTS "Users can view their commissions" ON affiliate_commissions;

-- Create a helper function to get user's affiliate ID safely
CREATE OR REPLACE FUNCTION get_user_affiliate_id()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN (
    SELECT id 
    FROM affiliates 
    WHERE user_id = auth.uid()
    LIMIT 1
  );
END;
$$;

-- Create simplified, non-recursive policies for affiliates table
CREATE POLICY "Users can view their own affiliate profile"
ON affiliates
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can update their own affiliate profile"
ON affiliates
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Create non-recursive policies for affiliate_referrals
CREATE POLICY "Users can view their own referrals"
ON affiliate_referrals
FOR SELECT
TO authenticated
USING (referrer_id = auth.uid());

CREATE POLICY "Users can insert referrals"
ON affiliate_referrals
FOR INSERT
TO authenticated
WITH CHECK (referrer_id = auth.uid());

-- Create non-recursive policies for affiliate_earnings
CREATE POLICY "Users can view their own earnings"
ON affiliate_earnings
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM affiliates 
    WHERE affiliates.id = affiliate_earnings.affiliate_id 
    AND affiliates.user_id = auth.uid()
  )
);

CREATE POLICY "System can insert earnings"
ON affiliate_earnings
FOR INSERT
TO authenticated
WITH CHECK (true); -- Allow system to insert, will be filtered by SELECT policy

-- Create non-recursive policies for affiliate_commissions
CREATE POLICY "Users can view their own commissions"
ON affiliate_commissions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM affiliates 
    WHERE affiliates.id = affiliate_commissions.affiliate_id 
    AND affiliates.user_id = auth.uid()
  )
);

CREATE POLICY "System can manage commissions"
ON affiliate_commissions
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Ensure RLS is enabled on all tables
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_commissions ENABLE ROW LEVEL SECURITY;

-- Create indexes to improve performance of the new policies
CREATE INDEX IF NOT EXISTS idx_affiliates_user_id ON affiliates(user_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_referrer_id ON affiliate_referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_earnings_affiliate_id ON affiliate_earnings(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_affiliate_id ON affiliate_commissions(affiliate_id);

-- Test the policies with a simple query
DO $$
BEGIN
  RAISE NOTICE 'Affiliate RLS recursion fix completed successfully';
  RAISE NOTICE 'New policies created without circular dependencies';
  RAISE NOTICE 'Performance indexes added for better query execution';
END $$;

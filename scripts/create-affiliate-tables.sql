-- Create affiliate system tables
CREATE TABLE IF NOT EXISTS affiliates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referral_code VARCHAR(20) UNIQUE NOT NULL,
  commission_rate DECIMAL(5,2) DEFAULT 10.00, -- Percentage (e.g., 10.00 for 10%)
  total_referrals INTEGER DEFAULT 0,
  total_earnings DECIMAL(12,2) DEFAULT 0.00,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create affiliate referrals table
CREATE TABLE IF NOT EXISTS affiliate_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
  referred_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referral_code VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'converted', 'cancelled')),
  conversion_date TIMESTAMP WITH TIME ZONE,
  subscription_value DECIMAL(10,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(referred_user_id) -- Each user can only be referred once
);

-- Create affiliate earnings table
CREATE TABLE IF NOT EXISTS affiliate_earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
  referral_id UUID REFERENCES affiliate_referrals(id) ON DELETE SET NULL,
  earning_type VARCHAR(20) NOT NULL CHECK (earning_type IN ('referral_bonus', 'monthly_commission', 'conversion_bonus')),
  amount DECIMAL(10,2) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  earned_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  paid_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_affiliates_user_id ON affiliates(user_id);
CREATE INDEX IF NOT EXISTS idx_affiliates_referral_code ON affiliates(referral_code);
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_affiliate_id ON affiliate_referrals(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_referred_user_id ON affiliate_referrals(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_earnings_affiliate_id ON affiliate_earnings(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_earnings_earned_date ON affiliate_earnings(earned_date);

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_affiliates_updated_at ON affiliates;
CREATE TRIGGER update_affiliates_updated_at
    BEFORE UPDATE ON affiliates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_affiliate_referrals_updated_at ON affiliate_referrals;
CREATE TRIGGER update_affiliate_referrals_updated_at
    BEFORE UPDATE ON affiliate_referrals
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_earnings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for affiliates
DROP POLICY IF EXISTS "Users can view their own affiliate data" ON affiliates;
CREATE POLICY "Users can view their own affiliate data" ON affiliates
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own affiliate data" ON affiliates;
CREATE POLICY "Users can insert their own affiliate data" ON affiliates
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own affiliate data" ON affiliates;
CREATE POLICY "Users can update their own affiliate data" ON affiliates
    FOR UPDATE USING (auth.uid() = user_id);

-- Create RLS policies for affiliate_referrals
DROP POLICY IF EXISTS "Affiliates can view their referrals" ON affiliate_referrals;
CREATE POLICY "Affiliates can view their referrals" ON affiliate_referrals
    FOR SELECT USING (
        affiliate_id IN (SELECT id FROM affiliates WHERE user_id = auth.uid())
    );

DROP POLICY IF EXISTS "System can insert referrals" ON affiliate_referrals;
CREATE POLICY "System can insert referrals" ON affiliate_referrals
    FOR INSERT WITH CHECK (true); -- Allow system to insert referrals

DROP POLICY IF EXISTS "Affiliates can update their referrals" ON affiliate_referrals;
CREATE POLICY "Affiliates can update their referrals" ON affiliate_referrals
    FOR UPDATE USING (
        affiliate_id IN (SELECT id FROM affiliates WHERE user_id = auth.uid())
    );

-- Create RLS policies for affiliate_earnings
DROP POLICY IF EXISTS "Affiliates can view their earnings" ON affiliate_earnings;
CREATE POLICY "Affiliates can view their earnings" ON affiliate_earnings
    FOR SELECT USING (
        affiliate_id IN (SELECT id FROM affiliates WHERE user_id = auth.uid())
    );

DROP POLICY IF EXISTS "System can insert earnings" ON affiliate_earnings;
CREATE POLICY "System can insert earnings" ON affiliate_earnings
    FOR INSERT WITH CHECK (true); -- Allow system to insert earnings

DROP POLICY IF EXISTS "Affiliates can update their earnings" ON affiliate_earnings;
CREATE POLICY "Affiliates can update their earnings" ON affiliate_earnings
    FOR UPDATE USING (
        affiliate_id IN (SELECT id FROM affiliates WHERE user_id = auth.uid())
    );

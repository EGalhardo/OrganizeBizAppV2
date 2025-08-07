CREATE TABLE IF NOT EXISTS referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  referrer_id UUID REFERENCES affiliates(id) ON DELETE CASCADE, -- The affiliate who referred
  referred_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE, -- The user who was referred
  commission_rate_at_referral NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' -- e.g., 'pending', 'converted', 'rejected'
);

ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Affiliates can view their own referrals." ON referrals
  FOR SELECT USING (auth.uid() = referrer_id);

CREATE POLICY "Users can be referred by an affiliate." ON referrals
  FOR INSERT WITH CHECK (auth.uid() = referred_user_id); -- Ensures the referred user is the one inserting

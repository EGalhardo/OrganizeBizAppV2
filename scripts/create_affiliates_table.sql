CREATE TABLE IF NOT EXISTS affiliates (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, -- Links directly to auth.users
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  referral_code TEXT NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  commission_rate NUMERIC NOT NULL DEFAULT 0.10 -- Default 10% commission
);

ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Affiliates can view their own profile." ON affiliates
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Affiliates can insert their own profile." ON affiliates
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Affiliates can update their own profile." ON affiliates
  FOR UPDATE USING (auth.uid() = id);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_affiliates_updated_at
BEFORE UPDATE ON affiliates
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

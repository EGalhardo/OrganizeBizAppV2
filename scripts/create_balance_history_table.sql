CREATE TABLE IF NOT EXISTS balance_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  balance_id UUID REFERENCES balances(id) ON DELETE CASCADE,
  amount_change NUMERIC NOT NULL,
  new_balance NUMERIC NOT NULL,
  description TEXT,
  transaction_type TEXT NOT NULL -- e.g., 'deposit', 'withdrawal', 'payment'
);

ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own balance history." ON balance_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own balance history." ON balance_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

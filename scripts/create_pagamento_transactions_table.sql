CREATE TABLE IF NOT EXISTS pagamento_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  type TEXT NOT NULL, -- 'receita' or 'despesa'
  category TEXT,
  description TEXT,
  transaction_date DATE NOT NULL DEFAULT now()
);

ALTER TABLE pagamento_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own payment transactions." ON pagamento_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own payment transactions." ON pagamento_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own payment transactions." ON pagamento_transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own payment transactions." ON pagamento_transactions
  FOR DELETE USING (auth.uid() = user_id);

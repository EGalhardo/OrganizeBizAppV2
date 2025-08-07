CREATE TABLE IF NOT EXISTS transferencia_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  from_caixa_item_id UUID REFERENCES caixa_items(id) ON DELETE CASCADE,
  to_caixa_item_id UUID REFERENCES caixa_items(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  description TEXT,
  transaction_date DATE NOT NULL DEFAULT now()
);

ALTER TABLE transferencia_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transfer transactions." ON transferencia_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transfer transactions." ON transferencia_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transfer transactions." ON transferencia_transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transfer transactions." ON transferencia_transactions
  FOR DELETE USING (auth.uid() = user_id);

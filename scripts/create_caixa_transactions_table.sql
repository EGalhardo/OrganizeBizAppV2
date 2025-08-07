CREATE TABLE IF NOT EXISTS caixa_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  caixa_item_id UUID REFERENCES caixa_items(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'entrada' or 'saida'
  amount NUMERIC NOT NULL,
  description TEXT,
  transaction_date DATE NOT NULL DEFAULT now()
);

ALTER TABLE caixa_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own caixa transactions." ON caixa_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own caixa transactions." ON caixa_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own caixa transactions." ON caixa_transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own caixa transactions." ON caixa_transactions
  FOR DELETE USING (auth.uid() = user_id);

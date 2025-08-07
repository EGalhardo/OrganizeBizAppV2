CREATE TABLE IF NOT EXISTS estoque_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  estoque_item_id UUID REFERENCES estoque_items(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'entrada' or 'saida'
  quantity INTEGER NOT NULL,
  transaction_date DATE NOT NULL DEFAULT now()
);

ALTER TABLE estoque_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own estoque transactions." ON estoque_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own estoque transactions." ON estoque_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own estoque transactions." ON estoque_transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own estoque transactions." ON estoque_transactions
  FOR DELETE USING (auth.uid() = user_id);

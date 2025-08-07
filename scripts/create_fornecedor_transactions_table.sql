CREATE TABLE IF NOT EXISTS fornecedor_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  fornecedor_id UUID REFERENCES fornecedores(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'compra', 'pagamento_efetuado', etc.
  amount NUMERIC NOT NULL,
  description TEXT,
  transaction_date DATE NOT NULL DEFAULT now()
);

ALTER TABLE fornecedor_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own supplier transactions." ON fornecedor_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own supplier transactions." ON fornecedor_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own supplier transactions." ON fornecedor_transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own supplier transactions." ON fornecedor_transactions
  FOR DELETE USING (auth.uid() = user_id);

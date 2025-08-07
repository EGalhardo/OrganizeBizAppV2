CREATE TABLE IF NOT EXISTS cliente_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'venda', 'pagamento_recebido', etc.
  amount NUMERIC NOT NULL,
  description TEXT,
  transaction_date DATE NOT NULL DEFAULT now()
);

ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own client transactions." ON cliente_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own client transactions." ON cliente_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own client transactions." ON cliente_transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own client transactions." ON cliente_transactions
  FOR DELETE USING (auth.uid() = user_id);

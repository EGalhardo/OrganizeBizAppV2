-- Creating caixa_transactions table for financial transaction tracking
CREATE TABLE IF NOT EXISTS caixa_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('Receita', 'Despesa')),
  nome TEXT NOT NULL,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  valor_total DECIMAL(10,2) NOT NULL CHECK (valor_total > 0),
  metodo_pagamento TEXT NOT NULL CHECK (metodo_pagamento IN ('Dinheiro', 'Cartão', 'Digital')),
  status_pagamento TEXT NOT NULL CHECK (status_pagamento IN ('Pago', 'Não Pago')),
  entidade_devedora TEXT,
  anexo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adding RLS policies for user data isolation
ALTER TABLE caixa_transactions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own transactions
CREATE POLICY "Users can view own caixa transactions" ON caixa_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can insert their own transactions
CREATE POLICY "Users can insert own caixa transactions" ON caixa_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own transactions
CREATE POLICY "Users can update own caixa transactions" ON caixa_transactions
  FOR UPDATE USING (auth.uid() = user_id);

-- Policy: Users can delete their own transactions
CREATE POLICY "Users can delete own caixa transactions" ON caixa_transactions
  FOR DELETE USING (auth.uid() = user_id);

-- Creating indexes for better performance
CREATE INDEX IF NOT EXISTS idx_caixa_transactions_user_id ON caixa_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_caixa_transactions_created_at ON caixa_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_caixa_transactions_tipo ON caixa_transactions(tipo);
CREATE INDEX IF NOT EXISTS idx_caixa_transactions_status ON caixa_transactions(status_pagamento);

-- Creating trigger for updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_caixa_transactions_updated_at 
  BEFORE UPDATE ON caixa_transactions 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

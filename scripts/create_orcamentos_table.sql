CREATE TABLE IF NOT EXISTS orcamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cliente TEXT NOT NULL,
  data_criacao TIMESTAMPTZ NOT NULL,
  validade TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('rascunho', 'enviado', 'aprovado', 'rejeitado', 'expirado')),
  subtotal NUMERIC NOT NULL,
  desconto NUMERIC NOT NULL DEFAULT 0.00,
  total NUMERIC NOT NULL,
  observacoes TEXT
);

ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own budgets." ON orcamentos
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budgets." ON orcamentos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budgets." ON orcamentos
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budgets." ON orcamentos
  FOR DELETE USING (auth.uid() = user_id);

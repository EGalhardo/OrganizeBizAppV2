CREATE TABLE IF NOT EXISTS metas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  modulo TEXT NOT NULL, -- Added: 'Caixa', 'Estoque', 'Clientes', 'Fornecedores', 'Transferencias', 'Pagamentos'
  tipo TEXT NOT NULL, -- Added: 'Receita', 'Despesa', 'EntradaStock', 'SaidaStock', 'NovosClientes', etc.
  periodo TEXT NOT NULL, -- Added: 'Diária', 'Semanal', 'Mensal', 'Anual'
  titulo TEXT NOT NULL, -- Renamed from 'name'
  descricao TEXT, -- Renamed from 'description'
  valor_meta NUMERIC NOT NULL, -- Renamed from 'target_amount'
  valor_atual NUMERIC DEFAULT 0.00, -- Renamed from 'current_amount'
  data_inicio DATE NOT NULL, -- Added
  data_fim DATE, -- Renamed from 'due_date', made optional
  status TEXT DEFAULT 'Ativa' -- Updated default status to match frontend
);

ALTER TABLE metas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own goals." ON metas
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own goals." ON metas
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals." ON metas
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own goals." ON metas
  FOR DELETE USING (auth.uid() = user_id);

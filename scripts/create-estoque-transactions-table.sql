-- Criar tabela para transações de estoque
CREATE TABLE IF NOT EXISTS estoque_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('EntradaStock', 'SaidaStock')),
  nome TEXT NOT NULL,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  valor_total DECIMAL(10,2) NOT NULL CHECK (valor_total >= 0),
  valor_unitario DECIMAL(10,2) GENERATED ALWAYS AS (valor_total / quantidade) STORED,
  anexo_url TEXT,
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_estoque_transactions_user_id ON estoque_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_estoque_transactions_tipo ON estoque_transactions(tipo);
CREATE INDEX IF NOT EXISTS idx_estoque_transactions_created_at ON estoque_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_estoque_transactions_nome ON estoque_transactions(nome);

-- Ativar Row Level Security
ALTER TABLE estoque_transactions ENABLE ROW LEVEL SECURITY;

-- Política para usuários autenticados verem apenas seus próprios dados
CREATE POLICY "Users can view own estoque transactions" ON estoque_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Política para usuários autenticados inserirem seus próprios dados
CREATE POLICY "Users can insert own estoque transactions" ON estoque_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Política para usuários autenticados atualizarem seus próprios dados
CREATE POLICY "Users can update own estoque transactions" ON estoque_transactions
  FOR UPDATE USING (auth.uid() = user_id);

-- Política para usuários autenticados deletarem seus próprios dados
CREATE POLICY "Users can delete own estoque transactions" ON estoque_transactions
  FOR DELETE USING (auth.uid() = user_id);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_estoque_transactions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar updated_at
CREATE TRIGGER update_estoque_transactions_updated_at
  BEFORE UPDATE ON estoque_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_estoque_transactions_updated_at();

-- Criar view para relatórios de estoque
CREATE OR REPLACE VIEW estoque_summary AS
SELECT 
  user_id,
  nome,
  SUM(CASE WHEN tipo = 'EntradaStock' THEN quantidade ELSE -quantidade END) as estoque_atual,
  AVG(valor_unitario) as preco_medio,
  COUNT(*) as total_movimentacoes,
  MAX(created_at) as ultima_movimentacao
FROM estoque_transactions
GROUP BY user_id, nome;

-- Função para calcular estoque baixo (menos de 10 unidades)
CREATE OR REPLACE FUNCTION get_estoque_baixo(user_uuid UUID)
RETURNS TABLE(
  produto TEXT,
  estoque_atual BIGINT,
  preco_medio NUMERIC,
  ultima_movimentacao TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    es.nome,
    es.estoque_atual,
    es.preco_medio,
    es.ultima_movimentacao
  FROM estoque_summary es
  WHERE es.user_id = user_uuid 
    AND es.estoque_atual < 10
    AND es.estoque_atual > 0
  ORDER BY es.estoque_atual ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

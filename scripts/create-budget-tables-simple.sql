-- Script simplificado para sistema de orçamentos
-- Criando apenas o essencial para evitar erros

-- Tabela principal de orçamentos
CREATE TABLE IF NOT EXISTS orcamentos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  numero_orcamento VARCHAR(50) UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cliente_nome VARCHAR(255) NOT NULL,
  cliente_email VARCHAR(255),
  cliente_telefone VARCHAR(50),
  cliente_endereco TEXT,
  status VARCHAR(50) DEFAULT 'rascunho' CHECK (status IN ('rascunho', 'pendente', 'aprovado', 'rejeitado', 'convertido', 'expirado')),
  subtotal DECIMAL(15,2) DEFAULT 0,
  desconto DECIMAL(15,2) DEFAULT 0,
  imposto DECIMAL(15,2) DEFAULT 0,
  total DECIMAL(15,2) DEFAULT 0,
  observacoes TEXT,
  data_validade DATE,
  data_criacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE NULL,
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id)
);

-- Tabela de itens do orçamento
CREATE TABLE IF NOT EXISTS orcamento_itens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  orcamento_id UUID REFERENCES orcamentos(id) ON DELETE CASCADE,
  descricao VARCHAR(500) NOT NULL,
  quantidade DECIMAL(10,2) NOT NULL DEFAULT 1,
  preco_unitario DECIMAL(15,2) NOT NULL,
  subtotal DECIMAL(15,2) DEFAULT 0,
  ordem INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de histórico/versionamento
CREATE TABLE IF NOT EXISTS orcamento_historico (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  orcamento_id UUID REFERENCES orcamentos(id) ON DELETE CASCADE,
  versao INTEGER NOT NULL DEFAULT 1,
  alteracao_tipo VARCHAR(100) NOT NULL,
  alteracao_descricao TEXT,
  dados_anteriores JSONB,
  dados_novos JSONB,
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de aprovações
CREATE TABLE IF NOT EXISTS orcamento_aprovacoes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  orcamento_id UUID REFERENCES orcamentos(id) ON DELETE CASCADE,
  aprovador_id UUID REFERENCES auth.users(id),
  status_anterior VARCHAR(50),
  status_novo VARCHAR(50),
  comentario TEXT,
  data_aprovacao TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices básicos
CREATE INDEX IF NOT EXISTS idx_orcamentos_user_id ON orcamentos(user_id);
CREATE INDEX IF NOT EXISTS idx_orcamentos_status ON orcamentos(status);
CREATE INDEX IF NOT EXISTS idx_orcamento_itens_orcamento_id ON orcamento_itens(orcamento_id);

-- RLS Policies básicas
ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamento_itens ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamento_historico ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamento_aprovacoes ENABLE ROW LEVEL SECURITY;

-- Removendo políticas existentes antes de criar novas para evitar erros
DROP POLICY IF EXISTS "Users can manage their own orcamentos" ON orcamentos;
DROP POLICY IF EXISTS "Users can manage items of their orcamentos" ON orcamento_itens;
DROP POLICY IF EXISTS "Users can view history of their orcamentos" ON orcamento_historico;
DROP POLICY IF EXISTS "Users can manage approvals" ON orcamento_aprovacoes;

-- Criando políticas sem IF NOT EXISTS que não é suportado
CREATE POLICY "Users can manage their own orcamentos" ON orcamentos
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage items of their orcamentos" ON orcamento_itens
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM orcamentos 
      WHERE orcamentos.id = orcamento_itens.orcamento_id 
      AND orcamentos.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view history of their orcamentos" ON orcamento_historico
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orcamentos 
      WHERE orcamentos.id = orcamento_historico.orcamento_id 
      AND orcamentos.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage approvals" ON orcamento_aprovacoes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM orcamentos 
      WHERE orcamentos.id = orcamento_aprovacoes.orcamento_id 
      AND orcamentos.user_id = auth.uid()
    )
  );

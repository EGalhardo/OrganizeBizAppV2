-- Reorganizando script para criar tabelas primeiro, depois triggers
-- Criar tabelas para sistema de orçamentos

-- Tabela principal de orçamentos
CREATE TABLE IF NOT EXISTS orcamentos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  numero_orcamento VARCHAR(50) UNIQUE NOT NULL DEFAULT '',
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

-- Criando índices após as tabelas
-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_orcamentos_user_id ON orcamentos(user_id);
CREATE INDEX IF NOT EXISTS idx_orcamentos_status ON orcamentos(status);
CREATE INDEX IF NOT EXISTS idx_orcamentos_numero ON orcamentos(numero_orcamento);
CREATE INDEX IF NOT EXISTS idx_orcamentos_data_criacao ON orcamentos(data_criacao);
CREATE INDEX IF NOT EXISTS idx_orcamento_itens_orcamento_id ON orcamento_itens(orcamento_id);
CREATE INDEX IF NOT EXISTS idx_orcamento_historico_orcamento_id ON orcamento_historico(orcamento_id);

-- Criando funções e triggers após as tabelas estarem prontas
-- Função para calcular subtotal dos itens
CREATE OR REPLACE FUNCTION calculate_item_subtotal()
RETURNS TRIGGER AS $$
BEGIN
  NEW.subtotal = NEW.quantidade * NEW.preco_unitario;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para gerar número sequencial
CREATE OR REPLACE FUNCTION generate_orcamento_number()
RETURNS TRIGGER AS $$
DECLARE
  next_number INTEGER;
  year_suffix VARCHAR(4);
BEGIN
  IF NEW.numero_orcamento IS NULL OR NEW.numero_orcamento = '' THEN
    year_suffix := EXTRACT(YEAR FROM NOW())::VARCHAR;
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(numero_orcamento FROM '^ORC-(\d+)-' || year_suffix || '$') AS INTEGER)), 0) + 1
    INTO next_number
    FROM orcamentos
    WHERE numero_orcamento ~ ('^ORC-\d+-' || year_suffix || '$')
    AND deleted_at IS NULL;
    
    NEW.numero_orcamento := 'ORC-' || LPAD(next_number::VARCHAR, 4, '0') || '-' || year_suffix;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para atualizar timestamp
CREATE OR REPLACE FUNCTION update_orcamento_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.data_atualizacao = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para calcular totais
CREATE OR REPLACE FUNCTION calculate_orcamento_totals()
RETURNS TRIGGER AS $$
DECLARE
  orcamento_id_var UUID;
  total_itens DECIMAL(15,2);
  orcamento_desconto DECIMAL(15,2);
  orcamento_imposto DECIMAL(15,2);
BEGIN
  IF TG_OP = 'DELETE' THEN
    orcamento_id_var := OLD.orcamento_id;
  ELSE
    orcamento_id_var := NEW.orcamento_id;
  END IF;
  
  SELECT COALESCE(SUM(subtotal), 0) INTO total_itens
  FROM orcamento_itens 
  WHERE orcamento_id = orcamento_id_var;
  
  SELECT COALESCE(desconto, 0), COALESCE(imposto, 0)
  INTO orcamento_desconto, orcamento_imposto
  FROM orcamentos 
  WHERE id = orcamento_id_var;
  
  UPDATE orcamentos 
  SET 
    subtotal = total_itens,
    total = total_itens - orcamento_desconto + orcamento_imposto,
    data_atualizacao = NOW()
  WHERE id = orcamento_id_var;
  
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Função de histórico simplificada para evitar erros de referência
CREATE OR REPLACE FUNCTION log_orcamento_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO orcamento_historico (
      orcamento_id, alteracao_tipo, alteracao_descricao, 
      dados_novos, user_id
    ) VALUES (
      NEW.id, 'criado', 'Orçamento criado',
      to_jsonb(NEW), NEW.user_id
    );
    
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO orcamento_historico (
      orcamento_id, alteracao_tipo, alteracao_descricao,
      dados_anteriores, dados_novos, user_id
    ) VALUES (
      NEW.id, 'editado', 'Orçamento editado',
      to_jsonb(OLD), to_jsonb(NEW), NEW.user_id
    );
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Criando triggers após todas as funções estarem prontas
-- Triggers
DROP TRIGGER IF EXISTS trigger_calculate_item_subtotal ON orcamento_itens;
CREATE TRIGGER trigger_calculate_item_subtotal
  BEFORE INSERT OR UPDATE ON orcamento_itens
  FOR EACH ROW
  EXECUTE FUNCTION calculate_item_subtotal();

DROP TRIGGER IF EXISTS trigger_generate_orcamento_number ON orcamentos;
CREATE TRIGGER trigger_generate_orcamento_number
  BEFORE INSERT ON orcamentos
  FOR EACH ROW
  EXECUTE FUNCTION generate_orcamento_number();

DROP TRIGGER IF EXISTS trigger_update_orcamento_timestamp ON orcamentos;
CREATE TRIGGER trigger_update_orcamento_timestamp
  BEFORE UPDATE ON orcamentos
  FOR EACH ROW
  EXECUTE FUNCTION update_orcamento_timestamp();

DROP TRIGGER IF EXISTS trigger_calculate_totals_insert ON orcamento_itens;
CREATE TRIGGER trigger_calculate_totals_insert
  AFTER INSERT ON orcamento_itens
  FOR EACH ROW
  EXECUTE FUNCTION calculate_orcamento_totals();

DROP TRIGGER IF EXISTS trigger_calculate_totals_update ON orcamento_itens;
CREATE TRIGGER trigger_calculate_totals_update
  AFTER UPDATE ON orcamento_itens
  FOR EACH ROW
  EXECUTE FUNCTION calculate_orcamento_totals();

DROP TRIGGER IF EXISTS trigger_calculate_totals_delete ON orcamento_itens;
CREATE TRIGGER trigger_calculate_totals_delete
  AFTER DELETE ON orcamento_itens
  FOR EACH ROW
  EXECUTE FUNCTION calculate_orcamento_totals();

DROP TRIGGER IF EXISTS trigger_log_orcamento_changes ON orcamentos;
CREATE TRIGGER trigger_log_orcamento_changes
  AFTER INSERT OR UPDATE ON orcamentos
  FOR EACH ROW
  EXECUTE FUNCTION log_orcamento_changes();

-- Configurando RLS por último
-- RLS Policies
ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamento_itens ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamento_historico ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamento_aprovacoes ENABLE ROW LEVEL SECURITY;

-- Políticas para orcamentos
DROP POLICY IF EXISTS "Users can view their own orcamentos" ON orcamentos;
CREATE POLICY "Users can view their own orcamentos" ON orcamentos
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Users can insert their own orcamentos" ON orcamentos;
CREATE POLICY "Users can insert their own orcamentos" ON orcamentos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own orcamentos" ON orcamentos;
CREATE POLICY "Users can update their own orcamentos" ON orcamentos
  FOR UPDATE USING (auth.uid() = user_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Users can delete their own orcamentos" ON orcamentos;
CREATE POLICY "Users can delete their own orcamentos" ON orcamentos
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para orcamento_itens
DROP POLICY IF EXISTS "Users can manage items of their orcamentos" ON orcamento_itens;
CREATE POLICY "Users can manage items of their orcamentos" ON orcamento_itens
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM orcamentos 
      WHERE orcamentos.id = orcamento_itens.orcamento_id 
      AND orcamentos.user_id = auth.uid()
      AND orcamentos.deleted_at IS NULL
    )
  );

-- Políticas para orcamento_historico
DROP POLICY IF EXISTS "Users can view history of their orcamentos" ON orcamento_historico;
CREATE POLICY "Users can view history of their orcamentos" ON orcamento_historico
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orcamentos 
      WHERE orcamentos.id = orcamento_historico.orcamento_id 
      AND orcamentos.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "System can insert history" ON orcamento_historico;
CREATE POLICY "System can insert history" ON orcamento_historico
  FOR INSERT WITH CHECK (true);

-- Políticas para orcamento_aprovacoes
DROP POLICY IF EXISTS "Users can view approvals of their orcamentos" ON orcamento_aprovacoes;
CREATE POLICY "Users can view approvals of their orcamentos" ON orcamento_aprovacoes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orcamentos 
      WHERE orcamentos.id = orcamento_aprovacoes.orcamento_id 
      AND orcamentos.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert approvals" ON orcamento_aprovacoes;
CREATE POLICY "Users can insert approvals" ON orcamento_aprovacoes
  FOR INSERT WITH CHECK (auth.uid() = aprovador_id);

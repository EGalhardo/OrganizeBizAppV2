-- Adicionar coluna deleted_at para soft delete na tabela orcamentos
ALTER TABLE orcamentos 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- Adicionar coluna updated_by para rastrear quem fez a última alteração
ALTER TABLE orcamentos 
ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id) DEFAULT NULL;

-- Criar índice para melhorar performance das consultas com soft delete
CREATE INDEX IF NOT EXISTS idx_orcamentos_deleted_at ON orcamentos(deleted_at);

-- Atualizar a política RLS para considerar soft delete
DROP POLICY IF EXISTS "Users can view their own orcamentos" ON orcamentos;
CREATE POLICY "Users can view their own orcamentos" ON orcamentos
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Users can insert their own orcamentos" ON orcamentos;
CREATE POLICY "Users can insert their own orcamentos" ON orcamentos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own orcamentos" ON orcamentos;
CREATE POLICY "Users can update their own orcamentos" ON orcamentos
  FOR UPDATE USING (auth.uid() = user_id);

-- Adicionar colunas similares nas outras tabelas relacionadas se necessário
ALTER TABLE orcamento_itens 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

ALTER TABLE orcamento_historico 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

ALTER TABLE orcamento_aprovacoes 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

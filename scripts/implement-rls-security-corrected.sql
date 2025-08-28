-- =====================================================
-- IMPLEMENTAÇÃO COMPLETA DE RLS PARA ORGANIZEBIZ
-- Versão Corrigida - Com estrutura de colunas correta
-- =====================================================

-- 1. FUNÇÕES DE SEGURANÇA BÁSICAS
-- =====================================================

-- Função para obter o user_id atual do Supabase Auth
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT auth.uid();
$$;

-- Função para verificar se o usuário é empreendedor
CREATE OR REPLACE FUNCTION is_empreendedor(user_uuid uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM usuarios 
    WHERE id = COALESCE(user_uuid, get_current_user_id())
    AND COALESCE(tipo_usuario, 'empreendedor') = 'empreendedor'
  );
$$;

-- Função para verificar se o usuário é trabalhador
CREATE OR REPLACE FUNCTION is_trabalhador(user_uuid uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM trabalhadores 
    WHERE user_id = COALESCE(user_uuid, get_current_user_id())
    AND status = 'ativo'
  );
$$;

-- Corrigir função para usar codigo_empresa em vez de empresa_id
-- Função para obter empresa do usuário atual
CREATE OR REPLACE FUNCTION get_user_empresa_codigo()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(
    (SELECT codigo_empresa FROM usuarios WHERE id = get_current_user_id()),
    (SELECT u.codigo_empresa FROM usuarios u 
     JOIN trabalhadores t ON t.empresa_id = u.id 
     WHERE t.user_id = get_current_user_id())
  );
$$;

-- Função para obter empresa_id do usuário atual (para trabalhadores)
CREATE OR REPLACE FUNCTION get_user_empresa_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(
    (SELECT id FROM usuarios WHERE id = get_current_user_id()),
    (SELECT empresa_id FROM trabalhadores WHERE user_id = get_current_user_id())
  );
$$;

-- Função para verificar permissão de trabalhador
CREATE OR REPLACE FUNCTION trabalhador_has_permission(modulo text, acao text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM trabalhador_permissoes tp
    JOIN trabalhadores t ON t.id = tp.trabalhador_id
    WHERE t.user_id = get_current_user_id()
    AND tp.modulo = modulo
    AND tp.acao = acao
    AND tp.ativo = true
  );
$$;

-- 2. TRIGGERS PARA AUTO-DEFINIR USER_ID
-- =====================================================

-- Trigger para tabela usuarios
CREATE OR REPLACE FUNCTION set_user_id_usuarios()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  NEW.id = get_current_user_id();
  RETURN NEW;
END;
$$;

-- Trigger para outras tabelas
CREATE OR REPLACE FUNCTION set_user_id_generic()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  NEW.usuario_id = get_current_user_id();
  RETURN NEW;
END;
$$;

-- 3. HABILITAR RLS EM TODAS AS TABELAS
-- =====================================================

-- Tabelas principais
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE funcoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE convites ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhador_permissoes ENABLE ROW LEVEL SECURITY;

-- Módulos de negócio
ALTER TABLE caixa_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE caixa_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE estoque_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE estoque_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedor_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamento_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE metas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tarefas_agendadas ENABLE ROW LEVEL SECURITY;

-- Tabelas adicionais se existirem
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'transferencias') THEN
        ALTER TABLE transferencias ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'pagamentos') THEN
        ALTER TABLE pagamentos ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'scheduled_reports') THEN
        ALTER TABLE scheduled_reports ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance_snapshots') THEN
        ALTER TABLE balance_snapshots ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'subscriptions') THEN
        ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'affiliates') THEN
        ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'automation_rules') THEN
        ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'audit_logs') THEN
        ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'messages') THEN
        ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_settings') THEN
        ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- 4. POLÍTICAS RLS PARA TABELA USUARIOS
-- =====================================================

-- Limpar políticas existentes
DROP POLICY IF EXISTS "usuarios_select_own" ON usuarios;
DROP POLICY IF EXISTS "usuarios_insert_own" ON usuarios;
DROP POLICY IF EXISTS "usuarios_update_own" ON usuarios;

-- Usuários podem ver apenas seus próprios dados
CREATE POLICY "usuarios_select_own" ON usuarios
  FOR SELECT USING (id = get_current_user_id());

CREATE POLICY "usuarios_insert_own" ON usuarios
  FOR INSERT WITH CHECK (id = get_current_user_id());

CREATE POLICY "usuarios_update_own" ON usuarios
  FOR UPDATE USING (id = get_current_user_id());

-- 5. POLÍTICAS RLS PARA TRABALHADORES
-- =====================================================

-- Limpar políticas existentes
DROP POLICY IF EXISTS "trabalhadores_select" ON trabalhadores;
DROP POLICY IF EXISTS "trabalhadores_insert" ON trabalhadores;
DROP POLICY IF EXISTS "trabalhadores_update" ON trabalhadores;

-- Empreendedores veem trabalhadores da sua empresa
-- Trabalhadores veem apenas seus próprios dados
CREATE POLICY "trabalhadores_select" ON trabalhadores
  FOR SELECT USING (
    empresa_id = get_current_user_id() OR
    user_id = get_current_user_id()
  );

CREATE POLICY "trabalhadores_insert" ON trabalhadores
  FOR INSERT WITH CHECK (
    empresa_id = get_current_user_id() AND
    is_empreendedor()
  );

CREATE POLICY "trabalhadores_update" ON trabalhadores
  FOR UPDATE USING (
    (empresa_id = get_current_user_id() AND is_empreendedor()) OR
    user_id = get_current_user_id()
  );

-- 6. POLÍTICAS RLS PARA MÓDULOS DE NEGÓCIO
-- =====================================================

-- Usar usuario_id em vez de user_id para as transações
-- Caixa Transactions
DROP POLICY IF EXISTS "caixa_select" ON caixa_transactions;
DROP POLICY IF EXISTS "caixa_insert" ON caixa_transactions;
DROP POLICY IF EXISTS "caixa_update" ON caixa_transactions;
DROP POLICY IF EXISTS "caixa_delete" ON caixa_transactions;

CREATE POLICY "caixa_select" ON caixa_transactions
  FOR SELECT USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('caixa', 'visualizar'))
  );

CREATE POLICY "caixa_insert" ON caixa_transactions
  FOR INSERT WITH CHECK (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('caixa', 'criar'))
  );

CREATE POLICY "caixa_update" ON caixa_transactions
  FOR UPDATE USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('caixa', 'editar'))
  );

CREATE POLICY "caixa_delete" ON caixa_transactions
  FOR DELETE USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('caixa', 'excluir'))
  );

-- Caixa Items
DROP POLICY IF EXISTS "caixa_items_access" ON caixa_items;
CREATE POLICY "caixa_items_access" ON caixa_items
  FOR ALL USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('caixa', 'visualizar'))
  );

-- Estoque Transactions
DROP POLICY IF EXISTS "estoque_select" ON estoque_transactions;
DROP POLICY IF EXISTS "estoque_insert" ON estoque_transactions;
DROP POLICY IF EXISTS "estoque_update" ON estoque_transactions;
DROP POLICY IF EXISTS "estoque_delete" ON estoque_transactions;

CREATE POLICY "estoque_select" ON estoque_transactions
  FOR SELECT USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('estoque', 'visualizar'))
  );

CREATE POLICY "estoque_insert" ON estoque_transactions
  FOR INSERT WITH CHECK (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('estoque', 'criar'))
  );

CREATE POLICY "estoque_update" ON estoque_transactions
  FOR UPDATE USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('estoque', 'editar'))
  );

CREATE POLICY "estoque_delete" ON estoque_transactions
  FOR DELETE USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('estoque', 'excluir'))
  );

-- Estoque Items
DROP POLICY IF EXISTS "estoque_items_access" ON estoque_items;
CREATE POLICY "estoque_items_access" ON estoque_items
  FOR ALL USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('estoque', 'visualizar'))
  );

-- Cliente Transactions
DROP POLICY IF EXISTS "cliente_select" ON cliente_transactions;
DROP POLICY IF EXISTS "cliente_insert" ON cliente_transactions;
DROP POLICY IF EXISTS "cliente_update" ON cliente_transactions;
DROP POLICY IF EXISTS "cliente_delete" ON cliente_transactions;

CREATE POLICY "cliente_select" ON cliente_transactions
  FOR SELECT USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('clientes', 'visualizar'))
  );

CREATE POLICY "cliente_insert" ON cliente_transactions
  FOR INSERT WITH CHECK (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('clientes', 'criar'))
  );

CREATE POLICY "cliente_update" ON cliente_transactions
  FOR UPDATE USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('clientes', 'editar'))
  );

CREATE POLICY "cliente_delete" ON cliente_transactions
  FOR DELETE USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('clientes', 'excluir'))
  );

-- Clientes
DROP POLICY IF EXISTS "clientes_access" ON clientes;
CREATE POLICY "clientes_access" ON clientes
  FOR ALL USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('clientes', 'visualizar'))
  );

-- Fornecedores
DROP POLICY IF EXISTS "fornecedores_access" ON fornecedores;
CREATE POLICY "fornecedores_access" ON fornecedores
  FOR ALL USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('fornecedores', 'visualizar'))
  );

-- Fornecedor Transactions
DROP POLICY IF EXISTS "fornecedor_transactions_access" ON fornecedor_transactions;
CREATE POLICY "fornecedor_transactions_access" ON fornecedor_transactions
  FOR ALL USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('fornecedores', 'visualizar'))
  );

-- Orçamentos
DROP POLICY IF EXISTS "orcamentos_access" ON orcamentos;
CREATE POLICY "orcamentos_access" ON orcamentos
  FOR ALL USING (
    usuario_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('orcamentos', 'visualizar'))
  );

-- Orçamento Items
DROP POLICY IF EXISTS "orcamento_items_access" ON orcamento_items;
CREATE POLICY "orcamento_items_access" ON orcamento_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM orcamentos o 
      WHERE o.id = orcamento_id 
      AND (o.usuario_id = get_current_user_id() OR 
           (is_trabalhador() AND trabalhador_has_permission('orcamentos', 'visualizar')))
    )
  );

-- Metas
DROP POLICY IF EXISTS "metas_access" ON metas;
CREATE POLICY "metas_access" ON metas
  FOR ALL USING (usuario_id = get_current_user_id());

-- Tarefas Agendadas
DROP POLICY IF EXISTS "tarefas_agendadas_access" ON tarefas_agendadas;
CREATE POLICY "tarefas_agendadas_access" ON tarefas_agendadas
  FOR ALL USING (usuario_id = get_current_user_id());

-- 7. POLÍTICAS PARA CONVITES E PERMISSÕES
-- =====================================================

-- Convites
DROP POLICY IF EXISTS "convites_select" ON convites;
DROP POLICY IF EXISTS "convites_insert" ON convites;

CREATE POLICY "convites_select" ON convites
  FOR SELECT USING (empresa_id = get_current_user_id());

CREATE POLICY "convites_insert" ON convites
  FOR INSERT WITH CHECK (
    empresa_id = get_current_user_id() AND
    is_empreendedor()
  );

-- Permissões
DROP POLICY IF EXISTS "permissoes_select" ON permissoes;
CREATE POLICY "permissoes_select" ON permissoes
  FOR SELECT USING (true); -- Todos podem ver permissões disponíveis

-- Trabalhador Permissões
DROP POLICY IF EXISTS "trabalhador_permissoes_select" ON trabalhador_permissoes;
DROP POLICY IF EXISTS "trabalhador_permissoes_manage" ON trabalhador_permissoes;

CREATE POLICY "trabalhador_permissoes_select" ON trabalhador_permissoes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM trabalhadores t
      WHERE t.id = trabalhador_id
      AND t.empresa_id = get_current_user_id()
    )
  );

CREATE POLICY "trabalhador_permissoes_manage" ON trabalhador_permissoes
  FOR ALL USING (
    is_empreendedor() AND
    EXISTS (
      SELECT 1 FROM trabalhadores t
      WHERE t.id = trabalhador_id
      AND t.empresa_id = get_current_user_id()
    )
  );

-- Funções
DROP POLICY IF EXISTS "funcoes_access" ON funcoes;
CREATE POLICY "funcoes_access" ON funcoes
  FOR ALL USING (usuario_id = get_current_user_id());

-- 8. APLICAR TRIGGERS
-- =====================================================

-- Trigger para usuarios
DROP TRIGGER IF EXISTS trigger_set_user_id_usuarios ON usuarios;
CREATE TRIGGER trigger_set_user_id_usuarios
  BEFORE INSERT ON usuarios
  FOR EACH ROW EXECUTE FUNCTION set_user_id_usuarios();

-- Triggers para outras tabelas com usuario_id
DROP TRIGGER IF EXISTS trigger_set_user_id_caixa ON caixa_transactions;
CREATE TRIGGER trigger_set_user_id_caixa
  BEFORE INSERT ON caixa_transactions
  FOR EACH ROW EXECUTE FUNCTION set_user_id_generic();

DROP TRIGGER IF EXISTS trigger_set_user_id_estoque ON estoque_transactions;
CREATE TRIGGER trigger_set_user_id_estoque
  BEFORE INSERT ON estoque_transactions
  FOR EACH ROW EXECUTE FUNCTION set_user_id_generic();

DROP TRIGGER IF EXISTS trigger_set_user_id_cliente ON cliente_transactions;
CREATE TRIGGER trigger_set_user_id_cliente
  BEFORE INSERT ON cliente_transactions
  FOR EACH ROW EXECUTE FUNCTION set_user_id_generic();

-- 9. POLÍTICAS CONDICIONAIS PARA TABELAS OPCIONAIS
-- =====================================================

-- Aplicar políticas apenas se as tabelas existirem
DO $$
BEGIN
    -- Transferências
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'transferencias') THEN
        EXECUTE 'DROP POLICY IF EXISTS "transferencias_access" ON transferencias';
        EXECUTE 'CREATE POLICY "transferencias_access" ON transferencias FOR ALL USING (usuario_id = get_current_user_id())';
    END IF;
    
    -- Pagamentos
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'pagamentos') THEN
        EXECUTE 'DROP POLICY IF EXISTS "pagamentos_access" ON pagamentos';
        EXECUTE 'CREATE POLICY "pagamentos_access" ON pagamentos FOR ALL USING (usuario_id = get_current_user_id())';
    END IF;
    
    -- Relatórios
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'scheduled_reports') THEN
        EXECUTE 'DROP POLICY IF EXISTS "reports_select" ON scheduled_reports';
        EXECUTE 'CREATE POLICY "reports_select" ON scheduled_reports FOR SELECT USING (usuario_id = get_current_user_id() OR (is_trabalhador() AND trabalhador_has_permission(''relatorios'', ''visualizar'')))';
    END IF;
    
    -- Outras tabelas...
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_settings') THEN
        EXECUTE 'DROP POLICY IF EXISTS "user_settings_access" ON user_settings';
        EXECUTE 'CREATE POLICY "user_settings_access" ON user_settings FOR ALL USING (usuario_id = get_current_user_id())';
    END IF;
END $$;

-- 10. COMENTÁRIOS E DOCUMENTAÇÃO
-- =====================================================

COMMENT ON FUNCTION get_current_user_id() IS 'Retorna o UUID do usuário autenticado atual';
COMMENT ON FUNCTION is_empreendedor() IS 'Verifica se o usuário é um empreendedor';
COMMENT ON FUNCTION is_trabalhador() IS 'Verifica se o usuário é um trabalhador ativo';
COMMENT ON FUNCTION get_user_empresa_id() IS 'Retorna o ID da empresa do usuário atual';
COMMENT ON FUNCTION get_user_empresa_codigo() IS 'Retorna o código da empresa do usuário atual';
COMMENT ON FUNCTION trabalhador_has_permission() IS 'Verifica se o trabalhador tem permissão específica';

-- Finalização
SELECT 'RLS Security implementado com sucesso! Estrutura de colunas corrigida.' as status;

-- =====================================================
-- IMPLEMENTAÇÃO COMPLETA DE RLS PARA ORGANIZEBIZ
-- Versão Corrigida - Sem acesso ao schema auth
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
    AND tipo_usuario = 'empreendedor'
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

-- Função para obter empresa_id do usuário atual
CREATE OR REPLACE FUNCTION get_user_empresa_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(
    (SELECT empresa_id FROM usuarios WHERE id = get_current_user_id()),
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
  NEW.user_id = get_current_user_id();
  RETURN NEW;
END;
$$;

-- 3. HABILITAR RLS EM TODAS AS TABELAS
-- =====================================================

-- Tabelas principais
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE funcoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE convites ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhador_permissoes ENABLE ROW LEVEL SECURITY;

-- Módulos de negócio
ALTER TABLE caixa_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE estoque_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transferencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE metas ENABLE ROW LEVEL SECURITY;

-- Relatórios e balanços
ALTER TABLE scheduled_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;

-- Sistema de assinaturas
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;

-- Sistema de afiliados
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_commissions ENABLE ROW LEVEL SECURITY;

-- Orçamentos
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;

-- Automação
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;

-- Auditoria
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Mensagens
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Configurações
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- 4. POLÍTICAS RLS PARA TABELA USUARIOS
-- =====================================================

-- Usuários podem ver apenas seus próprios dados
CREATE POLICY usuarios_select_own ON usuarios
  FOR SELECT USING (id = get_current_user_id());

CREATE POLICY usuarios_insert_own ON usuarios
  FOR INSERT WITH CHECK (id = get_current_user_id());

CREATE POLICY usuarios_update_own ON usuarios
  FOR UPDATE USING (id = get_current_user_id());

-- 5. POLÍTICAS RLS PARA TABELA EMPRESAS
-- =====================================================

-- Apenas empreendedores podem ver suas empresas
CREATE POLICY empresas_select ON empresas
  FOR SELECT USING (
    user_id = get_current_user_id() OR
    id = get_user_empresa_id()
  );

CREATE POLICY empresas_insert ON empresas
  FOR INSERT WITH CHECK (user_id = get_current_user_id());

CREATE POLICY empresas_update ON empresas
  FOR UPDATE USING (user_id = get_current_user_id());

-- 6. POLÍTICAS RLS PARA TRABALHADORES
-- =====================================================

-- Empreendedores veem trabalhadores da sua empresa
-- Trabalhadores veem apenas seus próprios dados
CREATE POLICY trabalhadores_select ON trabalhadores
  FOR SELECT USING (
    empresa_id = get_user_empresa_id() OR
    user_id = get_current_user_id()
  );

CREATE POLICY trabalhadores_insert ON trabalhadores
  FOR INSERT WITH CHECK (
    empresa_id = get_user_empresa_id() AND
    is_empreendedor()
  );

CREATE POLICY trabalhadores_update ON trabalhadores
  FOR UPDATE USING (
    (empresa_id = get_user_empresa_id() AND is_empreendedor()) OR
    user_id = get_current_user_id()
  );

-- 7. POLÍTICAS RLS PARA MÓDULOS DE NEGÓCIO
-- =====================================================

-- Caixa Transactions
CREATE POLICY caixa_select ON caixa_transactions
  FOR SELECT USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('caixa', 'visualizar'))
  );

CREATE POLICY caixa_insert ON caixa_transactions
  FOR INSERT WITH CHECK (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('caixa', 'criar'))
  );

CREATE POLICY caixa_update ON caixa_transactions
  FOR UPDATE USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('caixa', 'editar'))
  );

CREATE POLICY caixa_delete ON caixa_transactions
  FOR DELETE USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('caixa', 'excluir'))
  );

-- Estoque Transactions
CREATE POLICY estoque_select ON estoque_transactions
  FOR SELECT USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('estoque', 'visualizar'))
  );

CREATE POLICY estoque_insert ON estoque_transactions
  FOR INSERT WITH CHECK (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('estoque', 'criar'))
  );

CREATE POLICY estoque_update ON estoque_transactions
  FOR UPDATE USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('estoque', 'editar'))
  );

CREATE POLICY estoque_delete ON estoque_transactions
  FOR DELETE USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('estoque', 'excluir'))
  );

-- Cliente Transactions
CREATE POLICY cliente_select ON cliente_transactions
  FOR SELECT USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('clientes', 'visualizar'))
  );

CREATE POLICY cliente_insert ON cliente_transactions
  FOR INSERT WITH CHECK (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('clientes', 'criar'))
  );

CREATE POLICY cliente_update ON cliente_transactions
  FOR UPDATE USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('clientes', 'editar'))
  );

CREATE POLICY cliente_delete ON cliente_transactions
  FOR DELETE USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('clientes', 'excluir'))
  );

-- 8. POLÍTICAS PARA OUTRAS TABELAS
-- =====================================================

-- Transferências
CREATE POLICY transferencias_access ON transferencias
  FOR ALL USING (user_id = get_current_user_id());

-- Pagamentos
CREATE POLICY pagamentos_access ON pagamentos
  FOR ALL USING (user_id = get_current_user_id());

-- Metas
CREATE POLICY metas_access ON metas
  FOR ALL USING (user_id = get_current_user_id());

-- Relatórios
CREATE POLICY reports_select ON scheduled_reports
  FOR SELECT USING (
    user_id = get_current_user_id() OR
    (is_trabalhador() AND trabalhador_has_permission('relatorios', 'visualizar'))
  );

-- Balanços
CREATE POLICY balance_snapshots_access ON balance_snapshots
  FOR ALL USING (user_id = get_current_user_id());

CREATE POLICY balance_history_access ON balance_history
  FOR ALL USING (user_id = get_current_user_id());

-- Assinaturas
CREATE POLICY subscriptions_access ON subscriptions
  FOR ALL USING (user_id = get_current_user_id());

CREATE POLICY subscription_history_access ON subscription_history
  FOR ALL USING (user_id = get_current_user_id());

-- Afiliados
CREATE POLICY affiliates_access ON affiliates
  FOR ALL USING (user_id = get_current_user_id());

CREATE POLICY affiliate_commissions_access ON affiliate_commissions
  FOR ALL USING (user_id = get_current_user_id());

-- Orçamentos
CREATE POLICY budget_categories_access ON budget_categories
  FOR ALL USING (user_id = get_current_user_id());

CREATE POLICY budget_items_access ON budget_items
  FOR ALL USING (user_id = get_current_user_id());

-- Automação
CREATE POLICY automation_rules_access ON automation_rules
  FOR ALL USING (user_id = get_current_user_id());

CREATE POLICY automation_logs_access ON automation_logs
  FOR ALL USING (user_id = get_current_user_id());

-- Auditoria
CREATE POLICY audit_logs_access ON audit_logs
  FOR ALL USING (user_id = get_current_user_id());

-- Mensagens
CREATE POLICY messages_access ON messages
  FOR ALL USING (user_id = get_current_user_id());

-- Configurações
CREATE POLICY user_settings_access ON user_settings
  FOR ALL USING (user_id = get_current_user_id());

-- Convites
CREATE POLICY convites_select ON convites
  FOR SELECT USING (empresa_id = get_user_empresa_id());

CREATE POLICY convites_insert ON convites
  FOR INSERT WITH CHECK (
    empresa_id = get_user_empresa_id() AND
    is_empreendedor()
  );

-- Permissões
CREATE POLICY permissoes_select ON permissoes
  FOR SELECT USING (true); -- Todos podem ver permissões disponíveis

CREATE POLICY trabalhador_permissoes_select ON trabalhador_permissoes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM trabalhadores t
      WHERE t.id = trabalhador_id
      AND t.empresa_id = get_user_empresa_id()
    )
  );

CREATE POLICY trabalhador_permissoes_manage ON trabalhador_permissoes
  FOR ALL USING (
    is_empreendedor() AND
    EXISTS (
      SELECT 1 FROM trabalhadores t
      WHERE t.id = trabalhador_id
      AND t.empresa_id = get_user_empresa_id()
    )
  );

-- 9. APLICAR TRIGGERS
-- =====================================================

-- Trigger para usuarios
DROP TRIGGER IF EXISTS trigger_set_user_id_usuarios ON usuarios;
CREATE TRIGGER trigger_set_user_id_usuarios
  BEFORE INSERT ON usuarios
  FOR EACH ROW EXECUTE FUNCTION set_user_id_usuarios();

-- Triggers para outras tabelas com user_id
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

-- 10. COMENTÁRIOS E DOCUMENTAÇÃO
-- =====================================================

COMMENT ON FUNCTION get_current_user_id() IS 'Retorna o UUID do usuário autenticado atual';
COMMENT ON FUNCTION is_empreendedor() IS 'Verifica se o usuário é um empreendedor';
COMMENT ON FUNCTION is_trabalhador() IS 'Verifica se o usuário é um trabalhador ativo';
COMMENT ON FUNCTION get_user_empresa_id() IS 'Retorna o ID da empresa do usuário atual';
COMMENT ON FUNCTION trabalhador_has_permission() IS 'Verifica se o trabalhador tem permissão específica';

-- Finalização
SELECT 'RLS Security implementado com sucesso!' as status;

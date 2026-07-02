-- IMPLEMENTAÇÃO COMPLETA DE POLÍTICAS RLS PARA ISOLAMENTO ABSOLUTO DE DADOS
-- Este script implementa Row Level Security (RLS) em todas as tabelas do OrganizeBiz

-- 1. FUNÇÕES DE SEGURANÇA PERSONALIZADAS
-- =====================================

-- Função para verificar propriedade de dados
CREATE OR REPLACE FUNCTION auth.is_owner(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN auth.uid() = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar se usuário é empreendedor (owner da empresa)
CREATE OR REPLACE FUNCTION auth.is_empresa_owner(target_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Se o target_user_id é o próprio usuário logado, é owner
  RETURN auth.uid() = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar se usuário é trabalhador ativo com permissão
CREATE OR REPLACE FUNCTION auth.has_worker_permission(table_name TEXT, action_name TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  worker_exists BOOLEAN := FALSE;
BEGIN
  -- Verificar se existe trabalhador ativo com permissão
  SELECT EXISTS(
    SELECT 1 
    FROM public.trabalhadores t
    JOIN public.trabalhador_permissoes tp ON t.id = tp.trabalhador_id
    JOIN public.permissoes p ON tp.permissao_id = p.id
    WHERE t.user_id = auth.uid()
    AND t.status = 'ativo'
    AND t.deleted_at IS NULL
    AND p.modulo = table_name
    AND p.acao = action_name
    AND tp.concedida = TRUE
  ) INTO worker_exists;
  
  RETURN worker_exists;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para definir user_id automaticamente em INSERTs
CREATE OR REPLACE FUNCTION auth.set_user_id()
RETURNS TRIGGER AS $$
BEGIN
  -- Definir automaticamente o user_id como o usuário autenticado
  IF TG_OP = 'INSERT' THEN
    NEW.usuario_id = auth.uid();
    RETURN NEW;
  END IF;
  
  -- Impedir alteração de user_id em UPDATEs
  IF TG_OP = 'UPDATE' AND OLD.usuario_id != NEW.usuario_id THEN
    RAISE EXCEPTION 'Não é permitido alterar o campo usuario_id';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. HABILITAR RLS EM TODAS AS TABELAS
-- ====================================

-- Tabelas principais de transações
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caixa_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caixa_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estoque_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estoque_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cliente_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fornecedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fornecedor_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orcamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orcamento_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tarefas_agendadas ENABLE ROW LEVEL SECURITY;

-- Tabelas de pagamentos e transferências
ALTER TABLE public.transferencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;

-- Tabelas de saldo e histórico
ALTER TABLE public.balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.balance_history ENABLE ROW LEVEL SECURITY;

-- Tabelas de mensagens e configurações
ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_reports ENABLE ROW LEVEL SECURITY;

-- Tabelas de trabalhadores e permissões
ALTER TABLE public.trabalhadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabalhador_permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabalhador_historico ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.convites ENABLE ROW LEVEL SECURITY;

-- Tabelas de automação
ALTER TABLE public.automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_settings ENABLE ROW LEVEL SECURITY;

-- 3. POLÍTICAS RLS PARA TABELAS PRINCIPAIS
-- ========================================

-- USUÁRIOS: Cada usuário vê apenas seu próprio perfil
DROP POLICY IF EXISTS "users_own_data" ON public.usuarios;
CREATE POLICY "users_own_data" ON public.usuarios
FOR ALL USING (auth.uid() = id);

-- CAIXA TRANSACTIONS: Isolamento total por usuário
DROP POLICY IF EXISTS "caixa_transactions_isolation" ON public.caixa_transactions;
CREATE POLICY "caixa_transactions_isolation" ON public.caixa_transactions
FOR ALL USING (auth.uid() = usuario_id);

-- CAIXA ITEMS: Isolamento total por usuário
DROP POLICY IF EXISTS "caixa_items_isolation" ON public.caixa_items;
CREATE POLICY "caixa_items_isolation" ON public.caixa_items
FOR ALL USING (auth.uid() = usuario_id);

-- ESTOQUE TRANSACTIONS: Isolamento total por usuário
DROP POLICY IF EXISTS "estoque_transactions_isolation" ON public.estoque_transactions;
CREATE POLICY "estoque_transactions_isolation" ON public.estoque_transactions
FOR ALL USING (auth.uid() = usuario_id);

-- ESTOQUE ITEMS: Isolamento total por usuário
DROP POLICY IF EXISTS "estoque_items_isolation" ON public.estoque_items;
CREATE POLICY "estoque_items_isolation" ON public.estoque_items
FOR ALL USING (auth.uid() = usuario_id);

-- CLIENTES: Isolamento total por usuário
DROP POLICY IF EXISTS "clientes_isolation" ON public.clientes;
CREATE POLICY "clientes_isolation" ON public.clientes
FOR ALL USING (auth.uid() = usuario_id);

-- CLIENTE TRANSACTIONS: Isolamento total por usuário
DROP POLICY IF EXISTS "cliente_transactions_isolation" ON public.cliente_transactions;
CREATE POLICY "cliente_transactions_isolation" ON public.cliente_transactions
FOR ALL USING (auth.uid() = usuario_id);

-- FORNECEDORES: Isolamento total por usuário
DROP POLICY IF EXISTS "fornecedores_isolation" ON public.fornecedores;
CREATE POLICY "fornecedores_isolation" ON public.fornecedores
FOR ALL USING (auth.uid() = usuario_id);

-- FORNECEDOR TRANSACTIONS: Isolamento total por usuário
DROP POLICY IF EXISTS "fornecedor_transactions_isolation" ON public.fornecedor_transactions;
CREATE POLICY "fornecedor_transactions_isolation" ON public.fornecedor_transactions
FOR ALL USING (auth.uid() = usuario_id);

-- ORÇAMENTOS: Isolamento total por usuário
DROP POLICY IF EXISTS "orcamentos_isolation" ON public.orcamentos;
CREATE POLICY "orcamentos_isolation" ON public.orcamentos
FOR ALL USING (auth.uid() = usuario_id);

-- ORÇAMENTO ITEMS: Acesso via orçamento do usuário
DROP POLICY IF EXISTS "orcamento_items_isolation" ON public.orcamento_items;
CREATE POLICY "orcamento_items_isolation" ON public.orcamento_items
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.orcamentos 
    WHERE orcamentos.id = orcamento_items.orcamento_id 
    AND orcamentos.usuario_id = auth.uid()
  )
);

-- METAS: Isolamento total por usuário
DROP POLICY IF EXISTS "metas_isolation" ON public.metas;
CREATE POLICY "metas_isolation" ON public.metas
FOR ALL USING (auth.uid() = usuario_id);

-- TAREFAS AGENDADAS: Isolamento total por usuário
DROP POLICY IF EXISTS "tarefas_agendadas_isolation" ON public.tarefas_agendadas;
CREATE POLICY "tarefas_agendadas_isolation" ON public.tarefas_agendadas
FOR ALL USING (auth.uid() = usuario_id);

-- TRANSFERÊNCIAS: Isolamento total por usuário
DROP POLICY IF EXISTS "transferencias_isolation" ON public.transferencias;
CREATE POLICY "transferencias_isolation" ON public.transferencias
FOR ALL USING (auth.uid() = usuario_id);

-- PAGAMENTOS: Isolamento total por usuário
DROP POLICY IF EXISTS "pagamentos_isolation" ON public.pagamentos;
CREATE POLICY "pagamentos_isolation" ON public.pagamentos
FOR ALL USING (auth.uid() = usuario_id);

-- BALANCE: Isolamento total por usuário
DROP POLICY IF EXISTS "balance_isolation" ON public.balance;
CREATE POLICY "balance_isolation" ON public.balance
FOR ALL USING (auth.uid() = usuario_id);

-- BALANCE HISTORY: Isolamento total por usuário
DROP POLICY IF EXISTS "balance_history_isolation" ON public.balance_history;
CREATE POLICY "balance_history_isolation" ON public.balance_history
FOR ALL USING (auth.uid() = usuario_id);

-- 4. POLÍTICAS HIERÁRQUICAS PARA TRABALHADORES
-- ============================================

-- TRABALHADORES: Empreendedor vê todos, trabalhador vê apenas próprio perfil
DROP POLICY IF EXISTS "trabalhadores_hierarchical_access" ON public.trabalhadores;
CREATE POLICY "trabalhadores_hierarchical_access" ON public.trabalhadores
FOR SELECT USING (
  -- Empreendedor (created_by) pode ver todos trabalhadores que criou
  auth.uid() = created_by
  OR 
  -- Trabalhador pode ver apenas seu próprio perfil
  auth.uid() = user_id
);

-- Política para INSERT de trabalhadores (apenas empreendedores)
DROP POLICY IF EXISTS "trabalhadores_insert_policy" ON public.trabalhadores;
CREATE POLICY "trabalhadores_insert_policy" ON public.trabalhadores
FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Política para UPDATE de trabalhadores
DROP POLICY IF EXISTS "trabalhadores_update_policy" ON public.trabalhadores;
CREATE POLICY "trabalhadores_update_policy" ON public.trabalhadores
FOR UPDATE USING (
  auth.uid() = created_by OR auth.uid() = user_id
);

-- Política para DELETE de trabalhadores (apenas empreendedores)
DROP POLICY IF EXISTS "trabalhadores_delete_policy" ON public.trabalhadores;
CREATE POLICY "trabalhadores_delete_policy" ON public.trabalhadores
FOR DELETE USING (auth.uid() = created_by);

-- TRABALHADOR PERMISSÕES: Apenas empreendedor gerencia
DROP POLICY IF EXISTS "trabalhador_permissoes_management" ON public.trabalhador_permissoes;
CREATE POLICY "trabalhador_permissoes_management" ON public.trabalhador_permissoes
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.trabalhadores 
    WHERE trabalhadores.id = trabalhador_permissoes.trabalhador_id 
    AND trabalhadores.created_by = auth.uid()
  )
);

-- TRABALHADOR HISTÓRICO: Apenas empreendedor e próprio trabalhador
DROP POLICY IF EXISTS "trabalhador_historico_access" ON public.trabalhador_historico;
CREATE POLICY "trabalhador_historico_access" ON public.trabalhador_historico
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.trabalhadores 
    WHERE trabalhadores.id = trabalhador_historico.trabalhador_id 
    AND (trabalhadores.created_by = auth.uid() OR trabalhadores.user_id = auth.uid())
  )
);

-- CONVITES: Apenas quem criou o convite
DROP POLICY IF EXISTS "convites_creator_access" ON public.convites;
CREATE POLICY "convites_creator_access" ON public.convites
FOR ALL USING (auth.uid() = created_by);

-- 5. POLÍTICAS PARA MENSAGENS E CONFIGURAÇÕES
-- ===========================================

-- MENSAGENS: Isolamento por usuário
DROP POLICY IF EXISTS "mensagens_isolation" ON public.mensagens;
CREATE POLICY "mensagens_isolation" ON public.mensagens
FOR ALL USING (auth.uid() = user_id);

-- USER SETTINGS: Isolamento por usuário
DROP POLICY IF EXISTS "user_settings_isolation" ON public.user_settings;
CREATE POLICY "user_settings_isolation" ON public.user_settings
FOR ALL USING (auth.uid() = user_id);

-- SCHEDULED REPORTS: Isolamento por usuário
DROP POLICY IF EXISTS "scheduled_reports_isolation" ON public.scheduled_reports;
CREATE POLICY "scheduled_reports_isolation" ON public.scheduled_reports
FOR ALL USING (auth.uid() = user_id);

-- 6. POLÍTICAS PARA AUTOMAÇÃO
-- ===========================

-- AUTOMATION RULES: Isolamento por usuário
DROP POLICY IF EXISTS "automation_rules_isolation" ON public.automation_rules;
CREATE POLICY "automation_rules_isolation" ON public.automation_rules
FOR ALL USING (auth.uid() = user_id);

-- AUTOMATION LOGS: Isolamento por usuário
DROP POLICY IF EXISTS "automation_logs_isolation" ON public.automation_logs;
CREATE POLICY "automation_logs_isolation" ON public.automation_logs
FOR ALL USING (auth.uid() = user_id);

-- AUTOMATION SETTINGS: Isolamento por usuário
DROP POLICY IF EXISTS "automation_settings_isolation" ON public.automation_settings;
CREATE POLICY "automation_settings_isolation" ON public.automation_settings
FOR ALL USING (auth.uid() = user_id);

-- 7. TRIGGERS PARA DEFINIR USER_ID AUTOMATICAMENTE
-- ================================================

-- Aplicar trigger em todas as tabelas que têm usuario_id
DROP TRIGGER IF EXISTS set_user_id_trigger ON public.caixa_transactions;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.caixa_transactions
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.caixa_items;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.caixa_items
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.estoque_transactions;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.estoque_transactions
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.estoque_items;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.estoque_items
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.clientes;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.clientes
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.cliente_transactions;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.cliente_transactions
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.fornecedores;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.fornecedores
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.fornecedor_transactions;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.fornecedor_transactions
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.orcamentos;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.orcamentos
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.metas;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.metas
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.tarefas_agendadas;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.tarefas_agendadas
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.transferencias;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.transferencias
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.pagamentos;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.pagamentos
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.balance;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.balance
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

DROP TRIGGER IF EXISTS set_user_id_trigger ON public.balance_history;
CREATE TRIGGER set_user_id_trigger
  BEFORE INSERT OR UPDATE ON public.balance_history
  FOR EACH ROW EXECUTE FUNCTION auth.set_user_id();

-- 8. CONSTRAINTS DE INTEGRIDADE
-- =============================

-- Impedir que usuario_id seja NULL em tabelas críticas
ALTER TABLE public.caixa_transactions ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.caixa_items ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.estoque_transactions ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.estoque_items ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.clientes ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.cliente_transactions ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.fornecedores ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.fornecedor_transactions ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.orcamentos ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.metas ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.tarefas_agendadas ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.transferencias ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.balance ALTER COLUMN usuario_id SET NOT NULL;
ALTER TABLE public.balance_history ALTER COLUMN usuario_id SET NOT NULL;

-- 9. AUDITORIA E LOGS
-- ===================

-- Função para log de auditoria
CREATE OR REPLACE FUNCTION auth.audit_log()
RETURNS TRIGGER AS $$
BEGIN
  -- Log de todas as operações críticas
  INSERT INTO public.trabalhador_historico (
    trabalhador_id,
    campo_alterado,
    valor_anterior,
    valor_novo,
    alterado_por
  ) VALUES (
    COALESCE(NEW.id, OLD.id),
    TG_OP,
    CASE WHEN TG_OP = 'DELETE' THEN OLD::text ELSE NULL END,
    CASE WHEN TG_OP != 'DELETE' THEN NEW::text ELSE NULL END,
    auth.uid()
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar auditoria em tabelas críticas
DROP TRIGGER IF EXISTS audit_trigger ON public.usuarios;
CREATE TRIGGER audit_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.usuarios
  FOR EACH ROW EXECUTE FUNCTION auth.audit_log();

-- 10. VALIDAÇÕES FINAIS
-- =====================

-- Verificar se RLS está habilitado em todas as tabelas
DO $$
DECLARE
  table_name TEXT;
  rls_enabled BOOLEAN;
BEGIN
  FOR table_name IN 
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    SELECT relrowsecurity INTO rls_enabled
    FROM pg_class 
    WHERE relname = table_name;
    
    IF NOT rls_enabled THEN
      RAISE NOTICE 'AVISO: RLS não está habilitado na tabela %', table_name;
    END IF;
  END LOOP;
END $$;

-- Comentários de documentação
COMMENT ON FUNCTION auth.is_owner(UUID) IS 'Verifica se o usuário autenticado é proprietário do registro';
COMMENT ON FUNCTION auth.is_empresa_owner(UUID) IS 'Verifica se o usuário é proprietário da empresa';
COMMENT ON FUNCTION auth.has_worker_permission(TEXT, TEXT) IS 'Verifica se o trabalhador tem permissão específica';
COMMENT ON FUNCTION auth.set_user_id() IS 'Define automaticamente user_id e impede alterações não autorizadas';
COMMENT ON FUNCTION auth.audit_log() IS 'Registra logs de auditoria para operações críticas';

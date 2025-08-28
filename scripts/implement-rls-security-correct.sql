-- =====================================================
-- IMPLEMENTAÇÃO COMPLETA DE RLS (ROW LEVEL SECURITY)
-- OrganizeBiz - Isolamento Absoluto de Dados por Usuário
-- =====================================================

-- Habilitar RLS em todas as tabelas principais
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

-- =====================================================
-- POLÍTICAS RLS PARA TABELA USUARIOS
-- =====================================================

-- Usuários podem ver apenas seu próprio perfil
CREATE POLICY "usuarios_select_own" ON public.usuarios
    FOR SELECT USING (auth.uid() = id);

-- Usuários podem atualizar apenas seu próprio perfil
CREATE POLICY "usuarios_update_own" ON public.usuarios
    FOR UPDATE USING (auth.uid() = id);

-- Usuários podem inserir apenas seu próprio perfil
CREATE POLICY "usuarios_insert_own" ON public.usuarios
    FOR INSERT WITH CHECK (auth.uid() = id);

-- =====================================================
-- POLÍTICAS RLS PARA TABELAS COM USUARIO_ID
-- =====================================================

-- CAIXA TRANSACTIONS
CREATE POLICY "caixa_transactions_all" ON public.caixa_transactions
    FOR ALL USING (auth.uid() = usuario_id);

-- CAIXA ITEMS
CREATE POLICY "caixa_items_all" ON public.caixa_items
    FOR ALL USING (auth.uid() = usuario_id);

-- ESTOQUE TRANSACTIONS
CREATE POLICY "estoque_transactions_all" ON public.estoque_transactions
    FOR ALL USING (auth.uid() = usuario_id);

-- ESTOQUE ITEMS
CREATE POLICY "estoque_items_all" ON public.estoque_items
    FOR ALL USING (auth.uid() = usuario_id);

-- CLIENTES
CREATE POLICY "clientes_all" ON public.clientes
    FOR ALL USING (auth.uid() = usuario_id);

-- CLIENTE TRANSACTIONS
CREATE POLICY "cliente_transactions_all" ON public.cliente_transactions
    FOR ALL USING (auth.uid() = usuario_id);

-- FORNECEDORES
CREATE POLICY "fornecedores_all" ON public.fornecedores
    FOR ALL USING (auth.uid() = usuario_id);

-- FORNECEDOR TRANSACTIONS
CREATE POLICY "fornecedor_transactions_all" ON public.fornecedor_transactions
    FOR ALL USING (auth.uid() = usuario_id);

-- ORÇAMENTOS
CREATE POLICY "orcamentos_all" ON public.orcamentos
    FOR ALL USING (auth.uid() = usuario_id);

-- METAS
CREATE POLICY "metas_all" ON public.metas
    FOR ALL USING (auth.uid() = usuario_id);

-- TAREFAS AGENDADAS
CREATE POLICY "tarefas_agendadas_all" ON public.tarefas_agendadas
    FOR ALL USING (auth.uid() = usuario_id);

-- =====================================================
-- POLÍTICAS RLS PARA TABELAS SEM USUARIO_ID DIRETO
-- =====================================================

-- ORCAMENTO ITEMS (acesso via orçamento pai)
CREATE POLICY "orcamento_items_all" ON public.orcamento_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

-- =====================================================
-- TRIGGERS PARA DEFINIR USUARIO_ID AUTOMATICAMENTE
-- =====================================================

-- Função para definir usuario_id automaticamente
CREATE OR REPLACE FUNCTION set_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.usuario_id = auth.uid();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers para tabelas com usuario_id
CREATE TRIGGER set_usuario_id_caixa_transactions
    BEFORE INSERT ON public.caixa_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_caixa_items
    BEFORE INSERT ON public.caixa_items
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_estoque_transactions
    BEFORE INSERT ON public.estoque_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_estoque_items
    BEFORE INSERT ON public.estoque_items
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_clientes
    BEFORE INSERT ON public.clientes
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_cliente_transactions
    BEFORE INSERT ON public.cliente_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_fornecedores
    BEFORE INSERT ON public.fornecedores
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_fornecedor_transactions
    BEFORE INSERT ON public.fornecedor_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_orcamentos
    BEFORE INSERT ON public.orcamentos
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_metas
    BEFORE INSERT ON public.metas
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_tarefas_agendadas
    BEFORE INSERT ON public.tarefas_agendadas
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

-- =====================================================
-- VERIFICAÇÕES DE INTEGRIDADE
-- =====================================================

-- Constraint para garantir que usuario_id não seja nulo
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

-- =====================================================
-- COMENTÁRIOS E DOCUMENTAÇÃO
-- =====================================================

COMMENT ON POLICY "usuarios_select_own" ON public.usuarios IS 'Usuários podem ver apenas seu próprio perfil';
COMMENT ON POLICY "caixa_transactions_all" ON public.caixa_transactions IS 'Isolamento completo de transações de caixa por usuário';
COMMENT ON POLICY "estoque_transactions_all" ON public.estoque_transactions IS 'Isolamento completo de transações de estoque por usuário';
COMMENT ON POLICY "clientes_all" ON public.clientes IS 'Isolamento completo de clientes por usuário';
COMMENT ON POLICY "orcamento_items_all" ON public.orcamento_items IS 'Acesso a itens de orçamento via orçamento pai do usuário';

-- =====================================================
-- RESULTADO FINAL
-- =====================================================

SELECT 
    'RLS IMPLEMENTADO COM SUCESSO!' as status,
    'Todas as tabelas têm isolamento absoluto de dados por usuário' as resultado;

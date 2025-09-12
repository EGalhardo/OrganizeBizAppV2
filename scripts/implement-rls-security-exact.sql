-- ========================================
-- IMPLEMENTAÇÃO COMPLETA DE RLS (ROW LEVEL SECURITY)
-- Sistema OrganizeBiz - Isolamento Absoluto de Dados
-- ========================================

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

-- ========================================
-- POLÍTICAS RLS PARA TABELA USUARIOS
-- ========================================

-- Política para visualizar apenas o próprio perfil
CREATE POLICY "usuarios_select_own" ON public.usuarios
    FOR SELECT USING (auth.uid() = id);

-- Política para atualizar apenas o próprio perfil
CREATE POLICY "usuarios_update_own" ON public.usuarios
    FOR UPDATE USING (auth.uid() = id);

-- ========================================
-- POLÍTICAS RLS PARA CAIXA_TRANSACTIONS
-- ========================================

CREATE POLICY "caixa_transactions_select_own" ON public.caixa_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "caixa_transactions_insert_own" ON public.caixa_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "caixa_transactions_update_own" ON public.caixa_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "caixa_transactions_delete_own" ON public.caixa_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA CAIXA_ITEMS
-- ========================================

CREATE POLICY "caixa_items_select_own" ON public.caixa_items
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "caixa_items_insert_own" ON public.caixa_items
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "caixa_items_update_own" ON public.caixa_items
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "caixa_items_delete_own" ON public.caixa_items
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA ESTOQUE_TRANSACTIONS
-- ========================================

CREATE POLICY "estoque_transactions_select_own" ON public.estoque_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "estoque_transactions_insert_own" ON public.estoque_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "estoque_transactions_update_own" ON public.estoque_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "estoque_transactions_delete_own" ON public.estoque_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA ESTOQUE_ITEMS
-- ========================================

CREATE POLICY "estoque_items_select_own" ON public.estoque_items
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "estoque_items_insert_own" ON public.estoque_items
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "estoque_items_update_own" ON public.estoque_items
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "estoque_items_delete_own" ON public.estoque_items
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA CLIENTES
-- ========================================

CREATE POLICY "clientes_select_own" ON public.clientes
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "clientes_insert_own" ON public.clientes
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "clientes_update_own" ON public.clientes
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "clientes_delete_own" ON public.clientes
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA CLIENTE_TRANSACTIONS
-- ========================================

CREATE POLICY "cliente_transactions_select_own" ON public.cliente_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "cliente_transactions_insert_own" ON public.cliente_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "cliente_transactions_update_own" ON public.cliente_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "cliente_transactions_delete_own" ON public.cliente_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA FORNECEDORES
-- ========================================

CREATE POLICY "fornecedores_select_own" ON public.fornecedores
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "fornecedores_insert_own" ON public.fornecedores
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "fornecedores_update_own" ON public.fornecedores
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "fornecedores_delete_own" ON public.fornecedores
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA FORNECEDOR_TRANSACTIONS
-- ========================================

CREATE POLICY "fornecedor_transactions_select_own" ON public.fornecedor_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "fornecedor_transactions_insert_own" ON public.fornecedor_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "fornecedor_transactions_update_own" ON public.fornecedor_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "fornecedor_transactions_delete_own" ON public.fornecedor_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA ORCAMENTOS
-- ========================================

CREATE POLICY "orcamentos_select_own" ON public.orcamentos
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "orcamentos_insert_own" ON public.orcamentos
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "orcamentos_update_own" ON public.orcamentos
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "orcamentos_delete_own" ON public.orcamentos
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA ORCAMENTO_ITEMS
-- ========================================

CREATE POLICY "orcamento_items_select_own" ON public.orcamento_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

CREATE POLICY "orcamento_items_insert_own" ON public.orcamento_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

CREATE POLICY "orcamento_items_update_own" ON public.orcamento_items
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

CREATE POLICY "orcamento_items_delete_own" ON public.orcamento_items
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

-- ========================================
-- POLÍTICAS RLS PARA METAS
-- ========================================

CREATE POLICY "metas_select_own" ON public.metas
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "metas_insert_own" ON public.metas
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "metas_update_own" ON public.metas
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "metas_delete_own" ON public.metas
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- POLÍTICAS RLS PARA TAREFAS_AGENDADAS
-- ========================================

CREATE POLICY "tarefas_agendadas_select_own" ON public.tarefas_agendadas
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "tarefas_agendadas_insert_own" ON public.tarefas_agendadas
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "tarefas_agendadas_update_own" ON public.tarefas_agendadas
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "tarefas_agendadas_delete_own" ON public.tarefas_agendadas
    FOR DELETE USING (auth.uid() = usuario_id);

-- ========================================
-- TRIGGERS PARA DEFINIR USUARIO_ID AUTOMATICAMENTE
-- ========================================

-- Função para definir usuario_id automaticamente
CREATE OR REPLACE FUNCTION set_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.usuario_id = auth.uid();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers para definir usuario_id automaticamente em inserções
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

-- ========================================
-- RESULTADO FINAL
-- ========================================

SELECT 
    'RLS IMPLEMENTADO COM SUCESSO!' as status,
    'Todas as tabelas têm isolamento absoluto de dados por usuário' as resultado;

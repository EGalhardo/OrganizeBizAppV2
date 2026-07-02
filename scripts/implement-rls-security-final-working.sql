-- Sistema RLS Completo para OrganizeBiz
-- Implementa isolamento absoluto de dados por usuário

-- Habilitar RLS em todas as tabelas existentes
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

-- Políticas para tabela usuarios - usuário só vê seu próprio perfil
CREATE POLICY "usuarios_select_own" ON public.usuarios
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "usuarios_update_own" ON public.usuarios
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "usuarios_insert_own" ON public.usuarios
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Políticas para caixa_transactions - isolamento por usuario_id
CREATE POLICY "caixa_transactions_select" ON public.caixa_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "caixa_transactions_insert" ON public.caixa_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "caixa_transactions_update" ON public.caixa_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "caixa_transactions_delete" ON public.caixa_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para caixa_items
CREATE POLICY "caixa_items_select" ON public.caixa_items
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "caixa_items_insert" ON public.caixa_items
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "caixa_items_update" ON public.caixa_items
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "caixa_items_delete" ON public.caixa_items
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para estoque_transactions
CREATE POLICY "estoque_transactions_select" ON public.estoque_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "estoque_transactions_insert" ON public.estoque_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "estoque_transactions_update" ON public.estoque_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "estoque_transactions_delete" ON public.estoque_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para estoque_items
CREATE POLICY "estoque_items_select" ON public.estoque_items
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "estoque_items_insert" ON public.estoque_items
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "estoque_items_update" ON public.estoque_items
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "estoque_items_delete" ON public.estoque_items
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para clientes
CREATE POLICY "clientes_select" ON public.clientes
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "clientes_insert" ON public.clientes
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "clientes_update" ON public.clientes
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "clientes_delete" ON public.clientes
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para cliente_transactions
CREATE POLICY "cliente_transactions_select" ON public.cliente_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "cliente_transactions_insert" ON public.cliente_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "cliente_transactions_update" ON public.cliente_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "cliente_transactions_delete" ON public.cliente_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para fornecedores
CREATE POLICY "fornecedores_select" ON public.fornecedores
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "fornecedores_insert" ON public.fornecedores
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "fornecedores_update" ON public.fornecedores
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "fornecedores_delete" ON public.fornecedores
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para fornecedor_transactions
CREATE POLICY "fornecedor_transactions_select" ON public.fornecedor_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "fornecedor_transactions_insert" ON public.fornecedor_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "fornecedor_transactions_update" ON public.fornecedor_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "fornecedor_transactions_delete" ON public.fornecedor_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para orcamentos
CREATE POLICY "orcamentos_select" ON public.orcamentos
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "orcamentos_insert" ON public.orcamentos
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "orcamentos_update" ON public.orcamentos
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "orcamentos_delete" ON public.orcamentos
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para orcamento_items - usa JOIN com orcamentos para verificar propriedade
CREATE POLICY "orcamento_items_select" ON public.orcamento_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

CREATE POLICY "orcamento_items_insert" ON public.orcamento_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

CREATE POLICY "orcamento_items_update" ON public.orcamento_items
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

CREATE POLICY "orcamento_items_delete" ON public.orcamento_items
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

-- Políticas para metas
CREATE POLICY "metas_select" ON public.metas
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "metas_insert" ON public.metas
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "metas_update" ON public.metas
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "metas_delete" ON public.metas
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para tarefas_agendadas
CREATE POLICY "tarefas_agendadas_select" ON public.tarefas_agendadas
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "tarefas_agendadas_insert" ON public.tarefas_agendadas
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "tarefas_agendadas_update" ON public.tarefas_agendadas
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "tarefas_agendadas_delete" ON public.tarefas_agendadas
    FOR DELETE USING (auth.uid() = usuario_id);

-- Triggers para definir usuario_id automaticamente em inserções
CREATE OR REPLACE FUNCTION set_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.usuario_id = auth.uid();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar triggers nas tabelas que têm usuario_id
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

-- Resultado final
SELECT 
    'RLS IMPLEMENTADO COM SUCESSO!' as status,
    'Todas as tabelas têm isolamento absoluto de dados por usuário' as resultado;

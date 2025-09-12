-- Habilitar RLS em todas as tabelas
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

-- Políticas para tabela usuarios
CREATE POLICY "Usuários podem ver seu próprio perfil" ON public.usuarios
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar seu próprio perfil" ON public.usuarios
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Usuários podem inserir seu próprio perfil" ON public.usuarios
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Políticas para caixa_transactions
CREATE POLICY "Usuários podem ver suas transações de caixa" ON public.caixa_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir suas transações de caixa" ON public.caixa_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar suas transações de caixa" ON public.caixa_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar suas transações de caixa" ON public.caixa_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para caixa_items
CREATE POLICY "Usuários podem ver seus itens de caixa" ON public.caixa_items
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir seus itens de caixa" ON public.caixa_items
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar seus itens de caixa" ON public.caixa_items
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar seus itens de caixa" ON public.caixa_items
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para estoque_transactions
CREATE POLICY "Usuários podem ver suas transações de estoque" ON public.estoque_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir suas transações de estoque" ON public.estoque_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar suas transações de estoque" ON public.estoque_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar suas transações de estoque" ON public.estoque_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para estoque_items
CREATE POLICY "Usuários podem ver seus itens de estoque" ON public.estoque_items
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir seus itens de estoque" ON public.estoque_items
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar seus itens de estoque" ON public.estoque_items
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar seus itens de estoque" ON public.estoque_items
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para clientes
CREATE POLICY "Usuários podem ver seus clientes" ON public.clientes
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir seus clientes" ON public.clientes
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar seus clientes" ON public.clientes
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar seus clientes" ON public.clientes
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para cliente_transactions
CREATE POLICY "Usuários podem ver suas transações de clientes" ON public.cliente_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir suas transações de clientes" ON public.cliente_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar suas transações de clientes" ON public.cliente_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar suas transações de clientes" ON public.cliente_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para fornecedores
CREATE POLICY "Usuários podem ver seus fornecedores" ON public.fornecedores
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir seus fornecedores" ON public.fornecedores
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar seus fornecedores" ON public.fornecedores
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar seus fornecedores" ON public.fornecedores
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para fornecedor_transactions
CREATE POLICY "Usuários podem ver suas transações de fornecedores" ON public.fornecedor_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir suas transações de fornecedores" ON public.fornecedor_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar suas transações de fornecedores" ON public.fornecedor_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar suas transações de fornecedores" ON public.fornecedor_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para orcamentos
CREATE POLICY "Usuários podem ver seus orçamentos" ON public.orcamentos
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir seus orçamentos" ON public.orcamentos
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar seus orçamentos" ON public.orcamentos
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar seus orçamentos" ON public.orcamentos
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para orcamento_items
CREATE POLICY "Usuários podem ver itens de seus orçamentos" ON public.orcamento_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

CREATE POLICY "Usuários podem inserir itens em seus orçamentos" ON public.orcamento_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

CREATE POLICY "Usuários podem atualizar itens de seus orçamentos" ON public.orcamento_items
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

CREATE POLICY "Usuários podem deletar itens de seus orçamentos" ON public.orcamento_items
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos 
            WHERE orcamentos.id = orcamento_items.orcamento_id 
            AND orcamentos.usuario_id = auth.uid()
        )
    );

-- Políticas para metas
CREATE POLICY "Usuários podem ver suas metas" ON public.metas
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir suas metas" ON public.metas
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar suas metas" ON public.metas
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar suas metas" ON public.metas
    FOR DELETE USING (auth.uid() = usuario_id);

-- Políticas para tarefas_agendadas
CREATE POLICY "Usuários podem ver suas tarefas" ON public.tarefas_agendadas
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir suas tarefas" ON public.tarefas_agendadas
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar suas tarefas" ON public.tarefas_agendadas
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem deletar suas tarefas" ON public.tarefas_agendadas
    FOR DELETE USING (auth.uid() = usuario_id);

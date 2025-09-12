-- IMPLEMENTAÇÃO COMPLETA DE POLÍTICAS RLS PARA ORGANIZEBIZ
-- Sistema de segurança com isolamento absoluto de dados por usuário

-- ============================================================================
-- FUNÇÕES DE SEGURANÇA AUXILIARES
-- ============================================================================

-- Função para obter o ID do usuário atual
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS UUID AS $$
BEGIN
    RETURN auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar se o usuário é empreendedor (tem registro na tabela usuarios)
CREATE OR REPLACE FUNCTION is_empreendedor()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.usuarios 
        WHERE id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar se o usuário é trabalhador
CREATE OR REPLACE FUNCTION is_trabalhador()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.trabalhadores 
        WHERE user_id = auth.uid() AND status = 'ativo' AND deleted_at IS NULL
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para obter o empreendedor responsável pelo trabalhador
CREATE OR REPLACE FUNCTION get_empreendedor_from_trabalhador()
RETURNS UUID AS $$
BEGIN
    RETURN (
        SELECT created_by FROM public.trabalhadores 
        WHERE user_id = auth.uid() AND status = 'ativo' AND deleted_at IS NULL
        LIMIT 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- HABILITAR RLS EM TODAS AS TABELAS
-- ============================================================================

-- Tabelas principais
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

-- Tabelas de trabalhadores
ALTER TABLE public.funcoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabalhadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabalhador_permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabalhador_historico ENABLE ROW LEVEL SECURITY;

-- Tabelas adicionais (se existirem)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'transferencias') THEN
        ALTER TABLE public.transferencias ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'pagamentos') THEN
        ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance') THEN
        ALTER TABLE public.balance ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'mensagens') THEN
        ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'convites') THEN
        ALTER TABLE public.convites ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- ============================================================================
-- POLÍTICAS RLS PARA TABELA USUARIOS
-- ============================================================================

-- Remover políticas existentes
DROP POLICY IF EXISTS "usuarios_select_policy" ON public.usuarios;
DROP POLICY IF EXISTS "usuarios_insert_policy" ON public.usuarios;
DROP POLICY IF EXISTS "usuarios_update_policy" ON public.usuarios;
DROP POLICY IF EXISTS "usuarios_delete_policy" ON public.usuarios;

-- Políticas para usuarios
CREATE POLICY "usuarios_select_policy" ON public.usuarios
    FOR SELECT USING (id = auth.uid());

CREATE POLICY "usuarios_insert_policy" ON public.usuarios
    FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "usuarios_update_policy" ON public.usuarios
    FOR UPDATE USING (id = auth.uid());

CREATE POLICY "usuarios_delete_policy" ON public.usuarios
    FOR DELETE USING (id = auth.uid());

-- ============================================================================
-- POLÍTICAS RLS PARA TABELAS DE TRANSAÇÕES
-- ============================================================================

-- Caixa Transactions
DROP POLICY IF EXISTS "caixa_transactions_policy" ON public.caixa_transactions;
CREATE POLICY "caixa_transactions_policy" ON public.caixa_transactions
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- Caixa Items
DROP POLICY IF EXISTS "caixa_items_policy" ON public.caixa_items;
CREATE POLICY "caixa_items_policy" ON public.caixa_items
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- Estoque Transactions
DROP POLICY IF EXISTS "estoque_transactions_policy" ON public.estoque_transactions;
CREATE POLICY "estoque_transactions_policy" ON public.estoque_transactions
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- Estoque Items
DROP POLICY IF EXISTS "estoque_items_policy" ON public.estoque_items;
CREATE POLICY "estoque_items_policy" ON public.estoque_items
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- Cliente Transactions
DROP POLICY IF EXISTS "cliente_transactions_policy" ON public.cliente_transactions;
CREATE POLICY "cliente_transactions_policy" ON public.cliente_transactions
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- Fornecedor Transactions
DROP POLICY IF EXISTS "fornecedor_transactions_policy" ON public.fornecedor_transactions;
CREATE POLICY "fornecedor_transactions_policy" ON public.fornecedor_transactions
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- ============================================================================
-- POLÍTICAS RLS PARA TABELAS DE ENTIDADES
-- ============================================================================

-- Clientes
DROP POLICY IF EXISTS "clientes_policy" ON public.clientes;
CREATE POLICY "clientes_policy" ON public.clientes
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- Fornecedores
DROP POLICY IF EXISTS "fornecedores_policy" ON public.fornecedores;
CREATE POLICY "fornecedores_policy" ON public.fornecedores
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- Orçamentos
DROP POLICY IF EXISTS "orcamentos_policy" ON public.orcamentos;
CREATE POLICY "orcamentos_policy" ON public.orcamentos
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- Orçamento Items
DROP POLICY IF EXISTS "orcamento_items_policy" ON public.orcamento_items;
CREATE POLICY "orcamento_items_policy" ON public.orcamento_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.orcamentos o 
            WHERE o.id = orcamento_id 
            AND (o.usuario_id = auth.uid() OR o.usuario_id = get_empreendedor_from_trabalhador())
        )
    );

-- Metas
DROP POLICY IF EXISTS "metas_policy" ON public.metas;
CREATE POLICY "metas_policy" ON public.metas
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- Tarefas Agendadas
DROP POLICY IF EXISTS "tarefas_agendadas_policy" ON public.tarefas_agendadas;
CREATE POLICY "tarefas_agendadas_policy" ON public.tarefas_agendadas
    FOR ALL USING (
        usuario_id = auth.uid() OR 
        usuario_id = get_empreendedor_from_trabalhador()
    );

-- ============================================================================
-- POLÍTICAS RLS PARA SISTEMA DE TRABALHADORES
-- ============================================================================

-- Funcoes (todos podem visualizar)
DROP POLICY IF EXISTS "funcoes_select_policy" ON public.funcoes;
CREATE POLICY "funcoes_select_policy" ON public.funcoes
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Permissoes (todos podem visualizar)
DROP POLICY IF EXISTS "permissoes_select_policy" ON public.permissoes;
CREATE POLICY "permissoes_select_policy" ON public.permissoes
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Trabalhadores
DROP POLICY IF EXISTS "trabalhadores_policy" ON public.trabalhadores;
CREATE POLICY "trabalhadores_policy" ON public.trabalhadores
    FOR ALL USING (
        created_by = auth.uid() OR  -- Empreendedor vê seus trabalhadores
        user_id = auth.uid()        -- Trabalhador vê seus próprios dados
    );

-- Trabalhador Permissoes
DROP POLICY IF EXISTS "trabalhador_permissoes_policy" ON public.trabalhador_permissoes;
CREATE POLICY "trabalhador_permissoes_policy" ON public.trabalhador_permissoes
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.trabalhadores t 
            WHERE t.id = trabalhador_id 
            AND (t.created_by = auth.uid() OR t.user_id = auth.uid())
        )
    );

-- Trabalhador Historico
DROP POLICY IF EXISTS "trabalhador_historico_policy" ON public.trabalhador_historico;
CREATE POLICY "trabalhador_historico_policy" ON public.trabalhador_historico
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.trabalhadores t 
            WHERE t.id = trabalhador_id 
            AND (t.created_by = auth.uid() OR t.user_id = auth.uid())
        )
    );

-- ============================================================================
-- POLÍTICAS RLS PARA TABELAS ADICIONAIS (SE EXISTIREM)
-- ============================================================================

-- Transferencias
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'transferencias') THEN
        DROP POLICY IF EXISTS "transferencias_policy" ON public.transferencias;
        CREATE POLICY "transferencias_policy" ON public.transferencias
            FOR ALL USING (
                usuario_id = auth.uid() OR 
                usuario_id = get_empreendedor_from_trabalhador()
            );
    END IF;
END $$;

-- Pagamentos
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'pagamentos') THEN
        DROP POLICY IF EXISTS "pagamentos_policy" ON public.pagamentos;
        CREATE POLICY "pagamentos_policy" ON public.pagamentos
            FOR ALL USING (
                usuario_id = auth.uid() OR 
                usuario_id = get_empreendedor_from_trabalhador()
            );
    END IF;
END $$;

-- Balance
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance') THEN
        DROP POLICY IF EXISTS "balance_policy" ON public.balance;
        CREATE POLICY "balance_policy" ON public.balance
            FOR ALL USING (
                user_id = auth.uid() OR 
                user_id = get_empreendedor_from_trabalhador()
            );
    END IF;
END $$;

-- Mensagens
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'mensagens') THEN
        DROP POLICY IF EXISTS "mensagens_policy" ON public.mensagens;
        CREATE POLICY "mensagens_policy" ON public.mensagens
            FOR ALL USING (
                usuario_id = auth.uid() OR 
                usuario_id = get_empreendedor_from_trabalhador()
            );
    END IF;
END $$;

-- Convites
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'convites') THEN
        DROP POLICY IF EXISTS "convites_policy" ON public.convites;
        CREATE POLICY "convites_policy" ON public.convites
            FOR ALL USING (
                created_by = auth.uid()
            );
    END IF;
END $$;

-- ============================================================================
-- TRIGGERS PARA DEFINIR USUARIO_ID AUTOMATICAMENTE
-- ============================================================================

-- Função para definir usuario_id automaticamente
CREATE OR REPLACE FUNCTION set_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    -- Se usuario_id não foi definido, usar o usuário atual
    IF NEW.usuario_id IS NULL THEN
        NEW.usuario_id = auth.uid();
    END IF;
    
    -- Se for trabalhador, usar o empreendedor responsável
    IF NOT is_empreendedor() AND is_trabalhador() THEN
        NEW.usuario_id = get_empreendedor_from_trabalhador();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar trigger nas tabelas principais
DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.caixa_transactions;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.caixa_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.caixa_items;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.caixa_items
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.estoque_transactions;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.estoque_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.estoque_items;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.estoque_items
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

-- ============================================================================
-- SISTEMA DE AUDITORIA
-- ============================================================================

-- Tabela de auditoria
CREATE TABLE IF NOT EXISTS public.audit_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    table_name TEXT NOT NULL,
    operation TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id),
    old_data JSONB,
    new_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Política para audit_log
DROP POLICY IF EXISTS "audit_log_policy" ON public.audit_log;
CREATE POLICY "audit_log_policy" ON public.audit_log
    FOR SELECT USING (user_id = auth.uid());

-- Função de auditoria
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.audit_log (table_name, operation, user_id, old_data, new_data)
    VALUES (
        TG_TABLE_NAME,
        TG_OP,
        auth.uid(),
        CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- FINALIZAÇÃO
-- ============================================================================

-- Comentário de confirmação
COMMENT ON FUNCTION get_current_user_id() IS 'Função para obter o ID do usuário autenticado atual';
COMMENT ON FUNCTION is_empreendedor() IS 'Verifica se o usuário atual é um empreendedor';
COMMENT ON FUNCTION is_trabalhador() IS 'Verifica se o usuário atual é um trabalhador ativo';

-- Log de sucesso
DO $$
BEGIN
    RAISE NOTICE 'RLS IMPLEMENTADO COM SUCESSO! Sistema de segurança ativo em todas as tabelas.';
END $$;

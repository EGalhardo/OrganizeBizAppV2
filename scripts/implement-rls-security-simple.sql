-- Implementação de RLS (Row Level Security) para OrganizeBiz
-- Script simplificado usando apenas tabelas existentes e funções nativas do Supabase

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

-- Habilitar RLS em tabelas adicionais (se existirem)
DO $$
BEGIN
    -- Transferências
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'transferencias') THEN
        ALTER TABLE public.transferencias ENABLE ROW LEVEL SECURITY;
    END IF;
    
    -- Pagamentos
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'pagamentos') THEN
        ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;
    END IF;
    
    -- Trabalhadores
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'trabalhadores') THEN
        ALTER TABLE public.trabalhadores ENABLE ROW LEVEL SECURITY;
    END IF;
    
    -- Convites
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'convites') THEN
        ALTER TABLE public.convites ENABLE ROW LEVEL SECURITY;
    END IF;
    
    -- Mensagens
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'mensagens') THEN
        ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;
    END IF;
    
    -- Balance
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance') THEN
        ALTER TABLE public.balance ENABLE ROW LEVEL SECURITY;
    END IF;
    
    -- Subscriptions
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'subscriptions') THEN
        ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
    END IF;
    
    -- Affiliates
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'affiliates') THEN
        ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Políticas para tabela usuarios (cada usuário vê apenas seu próprio perfil)
DROP POLICY IF EXISTS "usuarios_policy" ON public.usuarios;
CREATE POLICY "usuarios_policy" ON public.usuarios
    FOR ALL USING (auth.uid() = id);

-- Políticas para caixa_transactions
DROP POLICY IF EXISTS "caixa_transactions_policy" ON public.caixa_transactions;
CREATE POLICY "caixa_transactions_policy" ON public.caixa_transactions
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para caixa_items
DROP POLICY IF EXISTS "caixa_items_policy" ON public.caixa_items;
CREATE POLICY "caixa_items_policy" ON public.caixa_items
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para estoque_transactions
DROP POLICY IF EXISTS "estoque_transactions_policy" ON public.estoque_transactions;
CREATE POLICY "estoque_transactions_policy" ON public.estoque_transactions
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para estoque_items
DROP POLICY IF EXISTS "estoque_items_policy" ON public.estoque_items;
CREATE POLICY "estoque_items_policy" ON public.estoque_items
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para clientes
DROP POLICY IF EXISTS "clientes_policy" ON public.clientes;
CREATE POLICY "clientes_policy" ON public.clientes
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para cliente_transactions
DROP POLICY IF EXISTS "cliente_transactions_policy" ON public.cliente_transactions;
CREATE POLICY "cliente_transactions_policy" ON public.cliente_transactions
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para fornecedores
DROP POLICY IF EXISTS "fornecedores_policy" ON public.fornecedores;
CREATE POLICY "fornecedores_policy" ON public.fornecedores
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para fornecedor_transactions
DROP POLICY IF EXISTS "fornecedor_transactions_policy" ON public.fornecedor_transactions;
CREATE POLICY "fornecedor_transactions_policy" ON public.fornecedor_transactions
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para orcamentos
DROP POLICY IF EXISTS "orcamentos_policy" ON public.orcamentos;
CREATE POLICY "orcamentos_policy" ON public.orcamentos
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para orcamento_items
DROP POLICY IF EXISTS "orcamento_items_policy" ON public.orcamento_items;
CREATE POLICY "orcamento_items_policy" ON public.orcamento_items
    FOR ALL USING (
        auth.uid() = (SELECT usuario_id FROM public.orcamentos WHERE id = orcamento_id)
    );

-- Políticas para metas
DROP POLICY IF EXISTS "metas_policy" ON public.metas;
CREATE POLICY "metas_policy" ON public.metas
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas para tarefas_agendadas
DROP POLICY IF EXISTS "tarefas_agendadas_policy" ON public.tarefas_agendadas;
CREATE POLICY "tarefas_agendadas_policy" ON public.tarefas_agendadas
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas condicionais para tabelas que podem existir
DO $$
BEGIN
    -- Transferências
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'transferencias') THEN
        DROP POLICY IF EXISTS "transferencias_policy" ON public.transferencias;
        CREATE POLICY "transferencias_policy" ON public.transferencias
            FOR ALL USING (auth.uid() = usuario_id);
    END IF;
    
    -- Pagamentos
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'pagamentos') THEN
        DROP POLICY IF EXISTS "pagamentos_policy" ON public.pagamentos;
        CREATE POLICY "pagamentos_policy" ON public.pagamentos
            FOR ALL USING (auth.uid() = usuario_id);
    END IF;
    
    -- Trabalhadores (empreendedor vê seus trabalhadores)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'trabalhadores') THEN
        DROP POLICY IF EXISTS "trabalhadores_policy" ON public.trabalhadores;
        CREATE POLICY "trabalhadores_policy" ON public.trabalhadores
            FOR ALL USING (
                auth.uid() = empreendedor_id OR auth.uid() = usuario_id
            );
    END IF;
    
    -- Convites (empreendedor vê seus convites)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'convites') THEN
        DROP POLICY IF EXISTS "convites_policy" ON public.convites;
        CREATE POLICY "convites_policy" ON public.convites
            FOR ALL USING (auth.uid() = empreendedor_id);
    END IF;
    
    -- Balance
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance') THEN
        DROP POLICY IF EXISTS "balance_policy" ON public.balance;
        CREATE POLICY "balance_policy" ON public.balance
            FOR ALL USING (auth.uid() = usuario_id);
    END IF;
    
    -- Subscriptions
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'subscriptions') THEN
        DROP POLICY IF EXISTS "subscriptions_policy" ON public.subscriptions;
        CREATE POLICY "subscriptions_policy" ON public.subscriptions
            FOR ALL USING (auth.uid() = user_id);
    END IF;
    
    -- Affiliates
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'affiliates') THEN
        DROP POLICY IF EXISTS "affiliates_policy" ON public.affiliates;
        CREATE POLICY "affiliates_policy" ON public.affiliates
            FOR ALL USING (auth.uid() = user_id);
    END IF;
END $$;

-- Trigger para definir automaticamente usuario_id nas inserções
CREATE OR REPLACE FUNCTION set_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.usuario_id = auth.uid();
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

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.clientes;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.clientes
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.cliente_transactions;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.cliente_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.fornecedores;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.fornecedores
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.fornecedor_transactions;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.fornecedor_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.orcamentos;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.orcamentos
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.metas;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.metas
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.tarefas_agendadas;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON public.tarefas_agendadas
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

-- Aplicar triggers condicionais
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'transferencias') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.transferencias;
        CREATE TRIGGER set_usuario_id_trigger
            BEFORE INSERT ON public.transferencias
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'pagamentos') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.pagamentos;
        CREATE TRIGGER set_usuario_id_trigger
            BEFORE INSERT ON public.pagamentos
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_trigger ON public.balance;
        CREATE TRIGGER set_usuario_id_trigger
            BEFORE INSERT ON public.balance
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;
END $$;

-- Mensagem de sucesso
SELECT 'RLS implementado com sucesso! Todas as tabelas agora têm isolamento de dados por usuário.' as resultado;

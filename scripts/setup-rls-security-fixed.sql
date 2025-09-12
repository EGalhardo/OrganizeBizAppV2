-- Script corrigido para configurar RLS apenas em tabelas (excluindo views)
-- Baseado no erro: estoque_summary é uma VIEW, não uma tabela

-- Primeiro, vamos verificar quais são tabelas vs views
DO $$
BEGIN
    RAISE NOTICE 'Verificando tipos de objetos...';
    
    -- Mostrar informações sobre os objetos
    PERFORM 
        schemaname, 
        tablename, 
        CASE 
            WHEN schemaname||'.'||tablename IN (
                SELECT schemaname||'.'||viewname FROM pg_views WHERE schemaname = 'public'
            ) THEN 'VIEW'
            ELSE 'TABLE'
        END as object_type
    FROM pg_tables 
    WHERE schemaname = 'public' 
    AND tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios');
END $$;

-- Ativar RLS apenas nas TABELAS (não views)
ALTER TABLE IF EXISTS public.cliente_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.estoque_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.fornecedor_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.usuarios ENABLE ROW LEVEL SECURITY;

-- Remover políticas existentes se houver
DROP POLICY IF EXISTS "Users can view own cliente_transactions" ON public.cliente_transactions;
DROP POLICY IF EXISTS "Users can insert own cliente_transactions" ON public.cliente_transactions;
DROP POLICY IF EXISTS "Users can update own cliente_transactions" ON public.cliente_transactions;
DROP POLICY IF EXISTS "Users can delete own cliente_transactions" ON public.cliente_transactions;

DROP POLICY IF EXISTS "Users can view own estoque_items" ON public.estoque_items;
DROP POLICY IF EXISTS "Users can insert own estoque_items" ON public.estoque_items;
DROP POLICY IF EXISTS "Users can update own estoque_items" ON public.estoque_items;
DROP POLICY IF EXISTS "Users can delete own estoque_items" ON public.estoque_items;

DROP POLICY IF EXISTS "Users can view own fornecedor_transactions" ON public.fornecedor_transactions;
DROP POLICY IF EXISTS "Users can insert own fornecedor_transactions" ON public.fornecedor_transactions;
DROP POLICY IF EXISTS "Users can update own fornecedor_transactions" ON public.fornecedor_transactions;
DROP POLICY IF EXISTS "Users can delete own fornecedor_transactions" ON public.fornecedor_transactions;

DROP POLICY IF EXISTS "Users can view own profile" ON public.usuarios;
DROP POLICY IF EXISTS "Users can update own profile" ON public.usuarios;

-- Criar políticas para cliente_transactions
CREATE POLICY "Users can view own cliente_transactions" ON public.cliente_transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cliente_transactions" ON public.cliente_transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cliente_transactions" ON public.cliente_transactions
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own cliente_transactions" ON public.cliente_transactions
    FOR DELETE USING (auth.uid() = user_id);

-- Criar políticas para estoque_items
CREATE POLICY "Users can view own estoque_items" ON public.estoque_items
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own estoque_items" ON public.estoque_items
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own estoque_items" ON public.estoque_items
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own estoque_items" ON public.estoque_items
    FOR DELETE USING (auth.uid() = user_id);

-- Criar políticas para fornecedor_transactions
CREATE POLICY "Users can view own fornecedor_transactions" ON public.fornecedor_transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own fornecedor_transactions" ON public.fornecedor_transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own fornecedor_transactions" ON public.fornecedor_transactions
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own fornecedor_transactions" ON public.fornecedor_transactions
    FOR DELETE USING (auth.uid() = user_id);

-- Criar políticas para usuarios (apenas SELECT e UPDATE, não INSERT/DELETE)
CREATE POLICY "Users can view own profile" ON public.usuarios
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.usuarios
    FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Verificar se RLS foi ativado com sucesso
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled,
    CASE 
        WHEN rowsecurity THEN '✅ RLS Ativado'
        ELSE '❌ RLS Desativado'
    END as status
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios')
ORDER BY tablename;

-- Listar políticas criadas
SELECT 
    schemaname,
    tablename,
    policyname,
    cmd,
    qual
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios')
ORDER BY tablename, policyname;

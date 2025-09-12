-- Script para testar se as políticas RLS estão funcionando corretamente
-- Execute este script após configurar o RLS para verificar a segurança

-- =====================================================
-- VERIFICAR STATUS RLS DAS TABELAS
-- =====================================================

-- Verificar se RLS está ativado em todas as tabelas
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled,
    CASE 
        WHEN rowsecurity = true THEN '✅ RLS Ativado'
        ELSE '❌ RLS Desativado'
    END as status
FROM pg_tables 
WHERE tablename IN (
    'cliente_transactions', 
    'estoque_items', 
    'estoque_summary', 
    'fornecedor_transactions', 
    'usuarios'
)
AND schemaname = 'public'
ORDER BY tablename;

-- =====================================================
-- VERIFICAR POLÍTICAS CRIADAS
-- =====================================================

-- Listar todas as políticas RLS criadas
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename IN (
    'cliente_transactions', 
    'estoque_items', 
    'estoque_summary', 
    'fornecedor_transactions', 
    'usuarios'
)
ORDER BY tablename, policyname;

-- =====================================================
-- TESTE DE SEGURANÇA (EXECUTAR COMO USUÁRIO AUTENTICADO)
-- =====================================================

-- IMPORTANTE: Os testes abaixo só funcionam quando executados 
-- por um usuário autenticado via Supabase Auth

-- Teste 1: Verificar se consegue acessar apenas dados próprios
-- SELECT COUNT(*) FROM cliente_transactions; -- Deve retornar apenas registros do usuário atual

-- Teste 2: Tentar inserir dados com user_id diferente (deve falhar)
-- INSERT INTO cliente_transactions (user_id, ...) VALUES ('outro-user-id', ...); -- Deve falhar

-- Teste 3: Verificar se políticas estão bloqueando acesso não autorizado
-- SET ROLE authenticated; -- Simular usuário autenticado
-- SELECT * FROM usuarios WHERE id != auth.uid(); -- Deve retornar vazio

-- =====================================================
-- COMANDOS PARA REVERTER (SE NECESSÁRIO)
-- =====================================================

-- CUIDADO: Só execute se precisar remover as políticas
-- DROP POLICY IF EXISTS "Users can view own cliente_transactions" ON cliente_transactions;
-- DROP POLICY IF EXISTS "Users can insert own cliente_transactions" ON cliente_transactions;
-- DROP POLICY IF EXISTS "Users can update own cliente_transactions" ON cliente_transactions;
-- DROP POLICY IF EXISTS "Users can delete own cliente_transactions" ON cliente_transactions;

-- ALTER TABLE cliente_transactions DISABLE ROW LEVEL SECURITY;

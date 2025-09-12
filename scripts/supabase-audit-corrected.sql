-- =====================================================
-- AUDITORIA COMPLETA DO SUPABASE
-- Verifica tabelas, RLS, autenticação e integridade
-- =====================================================

-- 1. ANÁLISE DE TABELAS
SELECT 'ANÁLISE DE TABELAS' as secao;

-- Verificar estrutura das tabelas principais
SELECT 
    'Estrutura das Tabelas' as verificacao,
    schemaname,
    tablename,
    tableowner,
    hasindexes,
    hasrules,
    hastriggers
FROM pg_tables 
WHERE schemaname = 'public'
AND tablename IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions')
ORDER BY tablename;

-- Verificar colunas das tabelas
SELECT 
    'Colunas das Tabelas' as verificacao,
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions')
ORDER BY table_name, ordinal_position;

-- Verificar foreign keys
SELECT 
    'Foreign Keys' as verificacao,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_schema = 'public';

-- 2. AUDITORIA DE RLS
SELECT 'AUDITORIA DE RLS' as secao;

-- Verificar status RLS das tabelas
SELECT 
    'Status RLS' as verificacao,
    schemaname,
    tablename,
    rowsecurity as rls_enabled,
    CASE 
        WHEN rowsecurity THEN 'RLS Ativado'
        ELSE 'RLS Desativado'
    END as status
FROM pg_tables 
WHERE schemaname = 'public'
AND tablename IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions')
ORDER BY tablename;

-- Contar políticas RLS por tabela
SELECT 
    'Contagem de Políticas RLS' as verificacao,
    tablename,
    COUNT(*) as total_policies
FROM pg_policies 
WHERE schemaname = 'public'
AND tablename IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions')
GROUP BY tablename
ORDER BY tablename;

-- Listar todas as políticas RLS
SELECT 
    'Detalhes das Políticas RLS' as verificacao,
    schemaname,
    tablename,
    policyname,
    cmd as command,
    qual as condition
FROM pg_policies 
WHERE schemaname = 'public'
AND tablename IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions')
ORDER BY tablename, policyname;

-- 3. VERIFICAÇÃO DE AUTENTICAÇÃO
SELECT 'VERIFICAÇÃO DE AUTENTICAÇÃO' as secao;

-- Verificar se schema auth existe
SELECT 
    'Schema Auth' as verificacao,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'auth') 
        THEN 'Schema auth existe'
        ELSE 'Schema auth não encontrado'
    END as status;

-- Verificar tabela de usuários
SELECT 
    'Tabela de Usuários' as verificacao,
    COUNT(*) as total_usuarios
FROM usuarios;

-- 4. ANÁLISE DE PERFORMANCE
SELECT 'ANÁLISE DE PERFORMANCE' as secao;

-- Verificar índices das tabelas
SELECT 
    'Índices das Tabelas' as verificacao,
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE schemaname = 'public'
AND tablename IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions')
ORDER BY tablename, indexname;

-- 5. VERIFICAÇÃO DE INTEGRIDADE
SELECT 'VERIFICAÇÃO DE INTEGRIDADE' as secao;

-- Verificar registos órfãos em cliente_transactions
SELECT 
    'Registos Órfãos - Cliente Transactions' as verificacao,
    COUNT(*) as registos_orfaos
FROM cliente_transactions ct
WHERE NOT EXISTS (
    SELECT 1 FROM usuarios u WHERE u.id = ct.usuario_id
);

-- Verificar registos órfãos em estoque_items
SELECT 
    'Registos Órfãos - Estoque Items' as verificacao,
    COUNT(*) as registos_orfaos
FROM estoque_items ei
WHERE NOT EXISTS (
    SELECT 1 FROM usuarios u WHERE u.id = ei.usuario_id
);

-- Verificar registos órfãos em fornecedor_transactions
SELECT 
    'Registos Órfãos - Fornecedor Transactions' as verificacao,
    COUNT(*) as registos_orfaos
FROM fornecedor_transactions ft
WHERE NOT EXISTS (
    SELECT 1 FROM usuarios u WHERE u.id = ft.usuario_id
);

-- 6. RESUMO FINAL
SELECT 'RESUMO FINAL' as secao;

SELECT 
    'Resumo da Auditoria' as verificacao,
    'Auditoria completa executada com sucesso' as resultado,
    NOW() as timestamp_execucao;

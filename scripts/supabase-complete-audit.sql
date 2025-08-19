-- =====================================================
-- AUDITORIA COMPLETA DO SUPABASE
-- =====================================================

-- 1. ANÁLISE DE TABELAS
-- =====================================================

-- Verificar integridade estrutural de todas as tabelas
SELECT 
    'ESTRUTURA DE TABELAS' as categoria,
    schemaname,
    tablename,
    tableowner,
    hasindexes,
    hasrules,
    hastriggers,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- Verificar colunas e tipos de dados
SELECT 
    'COLUNAS E TIPOS' as categoria,
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default,
    character_maximum_length
FROM information_schema.columns 
WHERE table_schema = 'public'
AND table_name IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions')
ORDER BY table_name, ordinal_position;

-- Verificar relacionamentos (foreign keys)
SELECT 
    'FOREIGN KEYS' as categoria,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    tc.constraint_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_schema = 'public';

-- Verificar índices
SELECT 
    'ÍNDICES' as categoria,
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- 2. AUDITORIA DE ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Verificar status RLS das tabelas
SELECT 
    'STATUS RLS' as categoria,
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

-- Verificar políticas RLS existentes
SELECT 
    'POLÍTICAS RLS' as categoria,
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Contar políticas por tabela
SELECT 
    'CONTAGEM POLÍTICAS' as categoria,
    tablename,
    COUNT(*) as total_policies,
    COUNT(CASE WHEN cmd = 'SELECT' THEN 1 END) as select_policies,
    COUNT(CASE WHEN cmd = 'INSERT' THEN 1 END) as insert_policies,
    COUNT(CASE WHEN cmd = 'UPDATE' THEN 1 END) as update_policies,
    COUNT(CASE WHEN cmd = 'DELETE' THEN 1 END) as delete_policies
FROM pg_policies 
WHERE schemaname = 'public'
AND tablename IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions')
GROUP BY tablename
ORDER BY tablename;

-- 3. VERIFICAÇÃO DE STORAGE/BUCKETS
-- =====================================================

-- Verificar buckets de storage
SELECT 
    'STORAGE BUCKETS' as categoria,
    id,
    name,
    owner,
    created_at,
    updated_at,
    public,
    avif_autodetection,
    file_size_limit,
    allowed_mime_types
FROM storage.buckets;

-- Verificar políticas de storage
SELECT 
    'POLÍTICAS STORAGE' as categoria,
    bucket_id,
    name,
    definition,
    check_expression
FROM storage.policies;

-- 4. ANÁLISE DE AUTENTICAÇÃO
-- =====================================================

-- Verificar configuração de auth
SELECT 
    'CONFIG AUTH' as categoria,
    'auth.users' as tabela,
    COUNT(*) as total_users
FROM auth.users;

-- Verificar usuários ativos vs confirmados
SELECT 
    'USUÁRIOS STATUS' as categoria,
    email_confirmed_at IS NOT NULL as email_confirmed,
    COUNT(*) as count
FROM auth.users
GROUP BY email_confirmed_at IS NOT NULL;

-- Verificar sessões ativas
SELECT 
    'SESSÕES ATIVAS' as categoria,
    COUNT(*) as active_sessions
FROM auth.sessions 
WHERE expires_at > NOW();

-- 5. PERFORMANCE E OTIMIZAÇÃO
-- =====================================================

-- Verificar tamanho das tabelas
SELECT 
    'TAMANHO TABELAS' as categoria,
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size,
    pg_total_relation_size(schemaname||'.'||tablename) as size_bytes
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Verificar estatísticas das tabelas
SELECT 
    'ESTATÍSTICAS' as categoria,
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes,
    n_live_tup as live_rows,
    n_dead_tup as dead_rows,
    last_vacuum,
    last_autovacuum,
    last_analyze,
    last_autoanalyze
FROM pg_stat_user_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- 6. VERIFICAÇÃO DE INTEGRIDADE
-- =====================================================

-- Verificar constraints violadas
SELECT 
    'CONSTRAINTS' as categoria,
    conname as constraint_name,
    contype as constraint_type,
    conrelid::regclass as table_name,
    CASE contype
        WHEN 'c' THEN 'CHECK'
        WHEN 'f' THEN 'FOREIGN KEY'
        WHEN 'p' THEN 'PRIMARY KEY'
        WHEN 'u' THEN 'UNIQUE'
        WHEN 't' THEN 'TRIGGER'
        WHEN 'x' THEN 'EXCLUSION'
    END as constraint_description
FROM pg_constraint 
WHERE connamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
ORDER BY conrelid::regclass, contype;

-- Verificar registos órfãos (exemplo para cliente_transactions)
SELECT 
    'REGISTOS ÓRFÃOS' as categoria,
    'cliente_transactions' as tabela,
    COUNT(*) as orphaned_records
FROM cliente_transactions ct
LEFT JOIN usuarios u ON ct.usuario_id = u.id
WHERE u.id IS NULL;

-- Verificar registos órfãos (exemplo para estoque_items)
SELECT 
    'REGISTOS ÓRFÃOS' as categoria,
    'estoque_items' as tabela,
    COUNT(*) as orphaned_records
FROM estoque_items ei
LEFT JOIN usuarios u ON ei.usuario_id = u.id
WHERE u.id IS NULL;

-- Verificar registos órfãos (exemplo para fornecedor_transactions)
SELECT 
    'REGISTOS ÓRFÃOS' as categoria,
    'fornecedor_transactions' as tabela,
    COUNT(*) as orphaned_records
FROM fornecedor_transactions ft
LEFT JOIN usuarios u ON ft.usuario_id = u.id
WHERE u.id IS NULL;

-- RESUMO FINAL DA AUDITORIA
-- =====================================================
SELECT 
    'RESUMO AUDITORIA' as categoria,
    'Auditoria completa executada em: ' || NOW()::timestamp as resultado;

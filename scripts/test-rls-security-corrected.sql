-- =====================================================
-- TESTES DE VALIDAÇÃO DAS POLÍTICAS RLS
-- Versão Corrigida
-- =====================================================

-- 1. VERIFICAR SE RLS ESTÁ HABILITADO
-- =====================================================

SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled,
  (SELECT count(*) FROM pg_policies WHERE schemaname = t.schemaname AND tablename = t.tablename) as policy_count
FROM pg_tables t
WHERE schemaname = 'public'
  AND tablename IN (
    'usuarios', 'empresas', 'trabalhadores', 'caixa_transactions', 
    'estoque_transactions', 'cliente_transactions', 'transferencias',
    'pagamentos', 'metas', 'scheduled_reports', 'subscriptions'
  )
ORDER BY tablename;

-- 2. LISTAR TODAS AS POLÍTICAS CRIADAS
-- =====================================================

SELECT 
  schemaname,
  tablename,
  policyname,
  cmd as command,
  qual as using_expression,
  with_check as check_expression
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 3. VERIFICAR FUNÇÕES DE SEGURANÇA
-- =====================================================

SELECT 
  routine_name,
  routine_type,
  security_type,
  is_deterministic
FROM information_schema.routines 
WHERE routine_schema = 'public'
  AND routine_name IN (
    'get_current_user_id',
    'is_empreendedor', 
    'is_trabalhador',
    'get_user_empresa_id',
    'trabalhador_has_permission'
  )
ORDER BY routine_name;

-- 4. VERIFICAR TRIGGERS
-- =====================================================

SELECT 
  trigger_name,
  event_object_table,
  action_timing,
  event_manipulation,
  action_statement
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
  AND trigger_name LIKE '%user_id%'
ORDER BY event_object_table;

-- 5. TESTE DE ISOLAMENTO BÁSICO
-- =====================================================

-- Verificar se as funções básicas funcionam
SELECT 
  'get_current_user_id()' as test_name,
  CASE 
    WHEN get_current_user_id() IS NOT NULL THEN 'PASS'
    ELSE 'FAIL - No authenticated user'
  END as result;

SELECT 
  'get_user_empresa_id()' as test_name,
  CASE 
    WHEN get_user_empresa_id() IS NOT NULL THEN 'PASS'
    ELSE 'INFO - No empresa_id found (normal for new users)'
  END as result;

-- 6. VERIFICAR ESTRUTURA DAS TABELAS PRINCIPAIS
-- =====================================================

SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public'
  AND table_name IN ('usuarios', 'empresas', 'trabalhadores')
  AND column_name IN ('id', 'user_id', 'empresa_id')
ORDER BY table_name, column_name;

-- 7. CONTAGEM DE REGISTROS POR TABELA (VISÍVEL PARA O USUÁRIO ATUAL)
-- =====================================================

SELECT 'usuarios' as tabela, count(*) as registros_visiveis FROM usuarios
UNION ALL
SELECT 'empresas' as tabela, count(*) as registros_visiveis FROM empresas
UNION ALL
SELECT 'trabalhadores' as tabela, count(*) as registros_visiveis FROM trabalhadores
UNION ALL
SELECT 'caixa_transactions' as tabela, count(*) as registros_visiveis FROM caixa_transactions
UNION ALL
SELECT 'estoque_transactions' as tabela, count(*) as registros_visiveis FROM estoque_transactions
UNION ALL
SELECT 'cliente_transactions' as tabela, count(*) as registros_visiveis FROM cliente_transactions
ORDER BY tabela;

-- 8. RESUMO FINAL
-- =====================================================

SELECT 
  'RLS Security Test Complete' as status,
  current_timestamp as executed_at,
  current_user as executed_by;

-- Mensagem de sucesso
SELECT 'Testes de RLS executados com sucesso! Verifique os resultados acima.' as message;

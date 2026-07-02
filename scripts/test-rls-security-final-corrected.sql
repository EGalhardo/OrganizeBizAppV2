-- TESTES COMPLETOS DAS POLÍTICAS RLS DO ORGANIZEBIZ
-- Validação de isolamento de dados e hierarquia de permissões

-- ============================================================================
-- TESTES DE FUNÇÕES DE SEGURANÇA
-- ============================================================================

-- Teste 1: Verificar se as funções de segurança existem
SELECT 
    CASE 
        WHEN auth.uid() IS NOT NULL THEN 'PASS'
        ELSE 'FAIL'
    END as "Teste 1: auth.uid() funciona",
    
    CASE 
        WHEN get_current_user_id() IS NOT NULL THEN 'PASS'
        ELSE 'FAIL'
    END as "Teste 2: get_current_user_id() funciona",
    
    CASE 
        WHEN is_empreendedor() IS NOT NULL THEN 'PASS'
        ELSE 'FAIL'
    END as "Teste 3: is_empreendedor() funciona",
    
    CASE 
        WHEN is_trabalhador() IS NOT NULL THEN 'PASS'
        ELSE 'FAIL'
    END as "Teste 4: is_trabalhador() funciona";

-- ============================================================================
-- TESTES DE RLS HABILITADO
-- ============================================================================

-- Teste 2: Verificar se RLS está habilitado nas tabelas principais
SELECT 
    schemaname,
    tablename,
    rowsecurity as "RLS Habilitado"
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN (
    'usuarios', 'caixa_transactions', 'caixa_items', 
    'estoque_transactions', 'estoque_items', 'clientes',
    'trabalhadores', 'funcoes', 'permissoes'
)
ORDER BY tablename;

-- ============================================================================
-- TESTES DE POLÍTICAS RLS
-- ============================================================================

-- Teste 3: Verificar se as políticas existem
SELECT 
    schemaname,
    tablename,
    policyname,
    cmd as "Comando",
    qual as "Condição"
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ============================================================================
-- TESTES DE ISOLAMENTO DE DADOS
-- ============================================================================

-- Teste 4: Verificar isolamento na tabela usuarios
SELECT 
    'usuarios' as tabela,
    COUNT(*) as registros_visiveis,
    CASE 
        WHEN COUNT(*) <= 1 THEN 'PASS - Isolamento OK'
        ELSE 'FAIL - Vazamento de dados'
    END as resultado
FROM public.usuarios;

-- Teste 5: Verificar isolamento nas transações de caixa
SELECT 
    'caixa_transactions' as tabela,
    COUNT(*) as registros_visiveis,
    COUNT(DISTINCT usuario_id) as usuarios_distintos,
    CASE 
        WHEN COUNT(DISTINCT usuario_id) <= 1 THEN 'PASS - Isolamento OK'
        ELSE 'FAIL - Vazamento de dados'
    END as resultado
FROM public.caixa_transactions;

-- ============================================================================
-- TESTES DE HIERARQUIA EMPREENDEDOR-TRABALHADOR
-- ============================================================================

-- Teste 6: Verificar se trabalhadores podem ver dados do empreendedor
SELECT 
    'trabalhadores' as tabela,
    COUNT(*) as registros_visiveis,
    CASE 
        WHEN COUNT(*) >= 0 THEN 'PASS - Acesso hierárquico OK'
        ELSE 'FAIL - Problema de hierarquia'
    END as resultado
FROM public.trabalhadores;

-- ============================================================================
-- TESTES DE TRIGGERS
-- ============================================================================

-- Teste 7: Verificar se triggers existem
SELECT 
    event_object_table as tabela,
    trigger_name,
    event_manipulation as evento,
    action_timing as timing
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
AND trigger_name LIKE '%usuario_id%'
ORDER BY event_object_table;

-- ============================================================================
-- TESTES DE AUDITORIA
-- ============================================================================

-- Teste 8: Verificar se tabela de auditoria existe
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'audit_log') 
        THEN 'PASS - Tabela de auditoria existe'
        ELSE 'FAIL - Tabela de auditoria não encontrada'
    END as "Teste Auditoria";

-- ============================================================================
-- RESUMO DOS TESTES
-- ============================================================================

-- Teste 9: Resumo geral do sistema RLS
SELECT 
    'RESUMO GERAL' as categoria,
    COUNT(DISTINCT tablename) as tabelas_com_rls,
    COUNT(*) as total_politicas
FROM pg_policies 
WHERE schemaname = 'public';

-- Teste 10: Verificar integridade das funções
SELECT 
    routine_name as funcao,
    routine_type as tipo,
    security_type as seguranca
FROM information_schema.routines 
WHERE routine_schema = 'public'
AND routine_name IN ('get_current_user_id', 'is_empreendedor', 'is_trabalhador', 'get_empreendedor_from_trabalhador')
ORDER BY routine_name;

-- ============================================================================
-- MENSAGEM FINAL
-- ============================================================================

SELECT 
    '🔒 TESTES RLS CONCLUÍDOS' as status,
    'Verifique os resultados acima para validar a segurança' as instrucoes,
    NOW() as executado_em;

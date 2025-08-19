-- Teste Completo de Integração Supabase
-- Este script verifica todas as configurações e funcionalidades

-- 1. VERIFICAÇÃO DE CONFIGURAÇÃO
-- Testar conectividade básica
SELECT 'Teste de Conectividade' as teste, 
       CASE WHEN current_database() IS NOT NULL 
            THEN 'SUCESSO - Conectado à base de dados' 
            ELSE 'ERRO - Não conectado' 
       END as resultado;

-- Verificar se RLS está ativado nas tabelas principais
SELECT 'Verificação RLS' as teste,
       tablename,
       CASE WHEN rowsecurity = true 
            THEN 'ATIVADO' 
            ELSE 'DESATIVADO' 
       END as status_rls
FROM pg_tables 
WHERE tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios')
  AND schemaname = 'public'
ORDER BY tablename;

-- Verificar políticas RLS existentes
SELECT 'Políticas RLS' as teste,
       tablename,
       policyname,
       cmd as operacao,
       CASE WHEN qual IS NOT NULL 
            THEN 'Política configurada' 
            ELSE 'Sem restrições' 
       END as status
FROM pg_policies 
WHERE tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios')
ORDER BY tablename, cmd;

-- 2. TESTE DE AUTENTICAÇÃO
-- Verificar se a tabela auth.users existe e está acessível
SELECT 'Tabela Auth Users' as teste,
       CASE WHEN EXISTS (
         SELECT 1 FROM information_schema.tables 
         WHERE table_schema = 'auth' AND table_name = 'users'
       ) THEN 'EXISTE' 
         ELSE 'NÃO EXISTE' 
       END as resultado;

-- 3. VERIFICAÇÃO DE SEGURANÇA
-- Testar se auth.uid() funciona (retornará NULL se não autenticado)
SELECT 'Função auth.uid()' as teste,
       CASE WHEN auth.uid() IS NULL 
            THEN 'Não autenticado (esperado em teste)' 
            ELSE CONCAT('Usuário autenticado: ', auth.uid()) 
       END as resultado;

-- 4. TESTE DE ESTRUTURA DAS TABELAS
-- Verificar estrutura das tabelas principais
SELECT 'Estrutura Tabelas' as teste,
       table_name,
       column_name,
       data_type,
       is_nullable
FROM information_schema.columns 
WHERE table_name IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios')
  AND table_schema = 'public'
ORDER BY table_name, ordinal_position;

-- 5. VERIFICAÇÃO DE PERFORMANCE
-- Testar velocidade de queries básicas
SELECT 'Performance Test' as teste,
       'SELECT simples' as operacao,
       COUNT(*) as total_registros
FROM cliente_transactions;

SELECT 'Performance Test' as teste,
       'SELECT com JOIN' as operacao,
       COUNT(*) as total_registros
FROM estoque_items ei
LEFT JOIN usuarios u ON ei.usuario_id = u.id;

-- Verificar índices existentes
SELECT 'Índices' as teste,
       tablename,
       indexname,
       indexdef
FROM pg_indexes 
WHERE tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios')
ORDER BY tablename;

-- RESUMO FINAL
SELECT '=== RESUMO DA VERIFICAÇÃO ===' as resultado;
SELECT 'Total de tabelas com RLS:' as metrica,
       COUNT(*) as valor
FROM pg_tables 
WHERE tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios')
  AND rowsecurity = true;

SELECT 'Total de políticas RLS:' as metrica,
       COUNT(*) as valor
FROM pg_policies 
WHERE tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios');

-- =====================================================
-- CORREÇÃO DE PROBLEMAS COMUNS DO SUPABASE
-- =====================================================

-- 1. CORREÇÕES DE TABELAS
-- =====================================================

-- Adicionar colunas em falta se necessário (exemplo)
-- ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
-- ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Criar índices para otimização
CREATE INDEX IF NOT EXISTS idx_cliente_transactions_usuario_id ON cliente_transactions(usuario_id);
CREATE INDEX IF NOT EXISTS idx_cliente_transactions_created_at ON cliente_transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_estoque_items_usuario_id ON estoque_items(usuario_id);
CREATE INDEX IF NOT EXISTS idx_fornecedor_transactions_usuario_id ON fornecedor_transactions(usuario_id);

-- 2. CORREÇÕES DE RLS
-- =====================================================

-- Garantir que RLS está ativado em todas as tabelas necessárias
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE estoque_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedor_transactions ENABLE ROW LEVEL SECURITY;

-- Recriar políticas se necessário (DROP e CREATE)
-- Para usuarios
DROP POLICY IF EXISTS "Users can view own profile" ON usuarios;
CREATE POLICY "Users can view own profile" ON usuarios
    FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON usuarios;
CREATE POLICY "Users can update own profile" ON usuarios
    FOR UPDATE USING (auth.uid() = id);

-- Para cliente_transactions
DROP POLICY IF EXISTS "Users can view own cliente_transactions" ON cliente_transactions;
CREATE POLICY "Users can view own cliente_transactions" ON cliente_transactions
    FOR SELECT USING (auth.uid() = usuario_id);

DROP POLICY IF EXISTS "Users can insert own cliente_transactions" ON cliente_transactions;
CREATE POLICY "Users can insert own cliente_transactions" ON cliente_transactions
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

DROP POLICY IF EXISTS "Users can update own cliente_transactions" ON cliente_transactions;
CREATE POLICY "Users can update own cliente_transactions" ON cliente_transactions
    FOR UPDATE USING (auth.uid() = usuario_id);

DROP POLICY IF EXISTS "Users can delete own cliente_transactions" ON cliente_transactions;
CREATE POLICY "Users can delete own cliente_transactions" ON cliente_transactions
    FOR DELETE USING (auth.uid() = usuario_id);

-- 3. CORREÇÕES DE STORAGE
-- =====================================================

-- Criar bucket se não existir
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false)
ON CONFLICT (id) DO NOTHING;

-- Políticas de storage para documentos
CREATE POLICY IF NOT EXISTS "Users can upload own documents" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY IF NOT EXISTS "Users can view own documents" ON storage.objects
    FOR SELECT USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY IF NOT EXISTS "Users can delete own documents" ON storage.objects
    FOR DELETE USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 4. CORREÇÕES DE PERFORMANCE
-- =====================================================

-- Atualizar estatísticas das tabelas
ANALYZE usuarios;
ANALYZE cliente_transactions;
ANALYZE estoque_items;
ANALYZE fornecedor_transactions;

-- Vacuum se necessário
-- VACUUM ANALYZE usuarios;
-- VACUUM ANALYZE cliente_transactions;
-- VACUUM ANALYZE estoque_items;
-- VACUUM ANALYZE fornecedor_transactions;

-- 5. VERIFICAÇÕES FINAIS
-- =====================================================

-- Verificar se todas as correções foram aplicadas
SELECT 
    'VERIFICAÇÃO FINAL' as status,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public'
AND tablename IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions');

-- Contar políticas após correções
SELECT 
    'POLÍTICAS APÓS CORREÇÃO' as status,
    tablename,
    COUNT(*) as total_policies
FROM pg_policies 
WHERE schemaname = 'public'
AND tablename IN ('usuarios', 'cliente_transactions', 'estoque_items', 'fornecedor_transactions')
GROUP BY tablename;

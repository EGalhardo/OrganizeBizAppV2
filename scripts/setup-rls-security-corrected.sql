-- Script para configurar Row Level Security (RLS) nas tabelas
-- Corrigido para usar 'usuario_id' em vez de 'user_id'

-- 1. ATIVAR RLS nas tabelas
ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE estoque_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedor_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;

-- 2. REMOVER políticas existentes se houver
DROP POLICY IF EXISTS "Users can view own cliente_transactions" ON cliente_transactions;
DROP POLICY IF EXISTS "Users can insert own cliente_transactions" ON cliente_transactions;
DROP POLICY IF EXISTS "Users can update own cliente_transactions" ON cliente_transactions;
DROP POLICY IF EXISTS "Users can delete own cliente_transactions" ON cliente_transactions;

DROP POLICY IF EXISTS "Users can view own estoque_items" ON estoque_items;
DROP POLICY IF EXISTS "Users can insert own estoque_items" ON estoque_items;
DROP POLICY IF EXISTS "Users can update own estoque_items" ON estoque_items;
DROP POLICY IF EXISTS "Users can delete own estoque_items" ON estoque_items;

DROP POLICY IF EXISTS "Users can view own fornecedor_transactions" ON fornecedor_transactions;
DROP POLICY IF EXISTS "Users can insert own fornecedor_transactions" ON fornecedor_transactions;
DROP POLICY IF EXISTS "Users can update own fornecedor_transactions" ON fornecedor_transactions;
DROP POLICY IF EXISTS "Users can delete own fornecedor_transactions" ON fornecedor_transactions;

DROP POLICY IF EXISTS "Users can view own profile" ON usuarios;
DROP POLICY IF EXISTS "Users can insert own profile" ON usuarios;
DROP POLICY IF EXISTS "Users can update own profile" ON usuarios;
DROP POLICY IF EXISTS "Users can delete own profile" ON usuarios;

-- 3. CRIAR políticas para cliente_transactions
CREATE POLICY "Users can view own cliente_transactions" ON cliente_transactions
  FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Users can insert own cliente_transactions" ON cliente_transactions
  FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Users can update own cliente_transactions" ON cliente_transactions
  FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Users can delete own cliente_transactions" ON cliente_transactions
  FOR DELETE USING (auth.uid() = usuario_id);

-- 4. CRIAR políticas para estoque_items
CREATE POLICY "Users can view own estoque_items" ON estoque_items
  FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Users can insert own estoque_items" ON estoque_items
  FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Users can update own estoque_items" ON estoque_items
  FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Users can delete own estoque_items" ON estoque_items
  FOR DELETE USING (auth.uid() = usuario_id);

-- 5. CRIAR políticas para fornecedor_transactions
CREATE POLICY "Users can view own fornecedor_transactions" ON fornecedor_transactions
  FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Users can insert own fornecedor_transactions" ON fornecedor_transactions
  FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Users can update own fornecedor_transactions" ON fornecedor_transactions
  FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Users can delete own fornecedor_transactions" ON fornecedor_transactions
  FOR DELETE USING (auth.uid() = usuario_id);

-- 6. CRIAR políticas para usuarios (usa 'id' diretamente pois referencia auth.users)
CREATE POLICY "Users can view own profile" ON usuarios
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON usuarios
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON usuarios
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can delete own profile" ON usuarios
  FOR DELETE USING (auth.uid() = id);

-- 7. VERIFICAR se RLS foi ativado corretamente
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled,
  CASE 
    WHEN rowsecurity = true THEN '✅ RLS Ativado'
    ELSE '❌ RLS Desativado'
  END as status
FROM pg_tables 
WHERE tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios')
  AND schemaname = 'public'
ORDER BY tablename;

-- 8. VERIFICAR políticas criadas
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd,
  qual
FROM pg_policies 
WHERE tablename IN ('cliente_transactions', 'estoque_items', 'fornecedor_transactions', 'usuarios')
  AND schemaname = 'public'
ORDER BY tablename, policyname;

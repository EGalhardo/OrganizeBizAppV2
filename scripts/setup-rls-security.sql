-- Script para configurar Row Level Security (RLS) nas tabelas sem proteção
-- Este script ativa RLS e cria políticas de segurança para cada operação CRUD

-- =====================================================
-- ATIVAR RLS NAS TABELAS
-- =====================================================

-- Ativar RLS na tabela cliente_transactions
ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;

-- Ativar RLS na tabela estoque_items  
ALTER TABLE estoque_items ENABLE ROW LEVEL SECURITY;

-- Ativar RLS na tabela estoque_summary
ALTER TABLE estoque_summary ENABLE ROW LEVEL SECURITY;

-- Ativar RLS na tabela fornecedor_transactions
ALTER TABLE fornecedor_transactions ENABLE ROW LEVEL SECURITY;

-- Ativar RLS na tabela usuarios
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLÍTICAS PARA CLIENTE_TRANSACTIONS
-- =====================================================

-- Política SELECT: usuários só podem ver suas próprias transações
CREATE POLICY "Users can view own cliente_transactions" ON cliente_transactions
    FOR SELECT USING (auth.uid() = user_id);

-- Política INSERT: usuários só podem inserir transações para si mesmos
CREATE POLICY "Users can insert own cliente_transactions" ON cliente_transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Política UPDATE: usuários só podem atualizar suas próprias transações
CREATE POLICY "Users can update own cliente_transactions" ON cliente_transactions
    FOR UPDATE USING (auth.uid() = user_id);

-- Política DELETE: usuários só podem deletar suas próprias transações
CREATE POLICY "Users can delete own cliente_transactions" ON cliente_transactions
    FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS PARA ESTOQUE_ITEMS
-- =====================================================

-- Política SELECT: usuários só podem ver seus próprios itens de estoque
CREATE POLICY "Users can view own estoque_items" ON estoque_items
    FOR SELECT USING (auth.uid() = user_id);

-- Política INSERT: usuários só podem inserir itens para si mesmos
CREATE POLICY "Users can insert own estoque_items" ON estoque_items
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Política UPDATE: usuários só podem atualizar seus próprios itens
CREATE POLICY "Users can update own estoque_items" ON estoque_items
    FOR UPDATE USING (auth.uid() = user_id);

-- Política DELETE: usuários só podem deletar seus próprios itens
CREATE POLICY "Users can delete own estoque_items" ON estoque_items
    FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS PARA ESTOQUE_SUMMARY
-- =====================================================

-- Política SELECT: usuários só podem ver seu próprio resumo de estoque
CREATE POLICY "Users can view own estoque_summary" ON estoque_summary
    FOR SELECT USING (auth.uid() = user_id);

-- Política INSERT: usuários só podem inserir resumos para si mesmos
CREATE POLICY "Users can insert own estoque_summary" ON estoque_summary
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Política UPDATE: usuários só podem atualizar seu próprio resumo
CREATE POLICY "Users can update own estoque_summary" ON estoque_summary
    FOR UPDATE USING (auth.uid() = user_id);

-- Política DELETE: usuários só podem deletar seu próprio resumo
CREATE POLICY "Users can delete own estoque_summary" ON estoque_summary
    FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS PARA FORNECEDOR_TRANSACTIONS
-- =====================================================

-- Política SELECT: usuários só podem ver suas próprias transações de fornecedor
CREATE POLICY "Users can view own fornecedor_transactions" ON fornecedor_transactions
    FOR SELECT USING (auth.uid() = user_id);

-- Política INSERT: usuários só podem inserir transações para si mesmos
CREATE POLICY "Users can insert own fornecedor_transactions" ON fornecedor_transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Política UPDATE: usuários só podem atualizar suas próprias transações
CREATE POLICY "Users can update own fornecedor_transactions" ON fornecedor_transactions
    FOR UPDATE USING (auth.uid() = user_id);

-- Política DELETE: usuários só podem deletar suas próprias transações
CREATE POLICY "Users can delete own fornecedor_transactions" ON fornecedor_transactions
    FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS PARA USUARIOS
-- =====================================================

-- Política SELECT: usuários só podem ver seu próprio perfil
CREATE POLICY "Users can view own profile" ON usuarios
    FOR SELECT USING (auth.uid() = id);

-- Política INSERT: usuários só podem criar seu próprio perfil
CREATE POLICY "Users can insert own profile" ON usuarios
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Política UPDATE: usuários só podem atualizar seu próprio perfil
CREATE POLICY "Users can update own profile" ON usuarios
    FOR UPDATE USING (auth.uid() = id);

-- Política DELETE: usuários só podem deletar seu próprio perfil
CREATE POLICY "Users can delete own profile" ON usuarios
    FOR DELETE USING (auth.uid() = id);

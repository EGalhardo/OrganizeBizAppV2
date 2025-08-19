-- =====================================================
-- CORREÇÃO DE PROBLEMAS COMUNS NO SUPABASE
-- Aplica correções baseadas na auditoria
-- =====================================================

-- 1. GARANTIR QUE RLS ESTÁ ATIVADO
SELECT 'ATIVANDO RLS NAS TABELAS' as acao;

-- Ativar RLS se não estiver ativo
DO $$
BEGIN
    -- Verificar e ativar RLS para cada tabela
    IF NOT (SELECT rowsecurity FROM pg_tables WHERE tablename = 'cliente_transactions' AND schemaname = 'public') THEN
        ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE 'RLS ativado para cliente_transactions';
    END IF;
    
    IF NOT (SELECT rowsecurity FROM pg_tables WHERE tablename = 'estoque_items' AND schemaname = 'public') THEN
        ALTER TABLE estoque_items ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE 'RLS ativado para estoque_items';
    END IF;
    
    IF NOT (SELECT rowsecurity FROM pg_tables WHERE tablename = 'fornecedor_transactions' AND schemaname = 'public') THEN
        ALTER TABLE fornecedor_transactions ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE 'RLS ativado para fornecedor_transactions';
    END IF;
    
    IF NOT (SELECT rowsecurity FROM pg_tables WHERE tablename = 'usuarios' AND schemaname = 'public') THEN
        ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE 'RLS ativado para usuarios';
    END IF;
END $$;

-- 2. CRIAR ÍNDICES PARA PERFORMANCE
SELECT 'CRIANDO ÍNDICES PARA PERFORMANCE' as acao;

-- Índices para usuario_id (se não existirem)
DO $$
BEGIN
    -- Índice para cliente_transactions
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_cliente_transactions_usuario_id') THEN
        CREATE INDEX idx_cliente_transactions_usuario_id ON cliente_transactions(usuario_id);
        RAISE NOTICE 'Índice criado para cliente_transactions.usuario_id';
    END IF;
    
    -- Índice para estoque_items
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_estoque_items_usuario_id') THEN
        CREATE INDEX idx_estoque_items_usuario_id ON estoque_items(usuario_id);
        RAISE NOTICE 'Índice criado para estoque_items.usuario_id';
    END IF;
    
    -- Índice para fornecedor_transactions
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_fornecedor_transactions_usuario_id') THEN
        CREATE INDEX idx_fornecedor_transactions_usuario_id ON fornecedor_transactions(usuario_id);
        RAISE NOTICE 'Índice criado para fornecedor_transactions.usuario_id';
    END IF;
END $$;

-- 3. VERIFICAR E CORRIGIR POLÍTICAS RLS
SELECT 'VERIFICANDO POLÍTICAS RLS' as acao;

-- Verificar se todas as políticas necessárias existem
DO $$
DECLARE
    policy_count INTEGER;
BEGIN
    -- Verificar políticas para cliente_transactions
    SELECT COUNT(*) INTO policy_count 
    FROM pg_policies 
    WHERE tablename = 'cliente_transactions' AND schemaname = 'public';
    
    IF policy_count < 4 THEN
        RAISE NOTICE 'Políticas RLS incompletas para cliente_transactions. Total encontrado: %', policy_count;
    ELSE
        RAISE NOTICE 'Políticas RLS completas para cliente_transactions: %', policy_count;
    END IF;
    
    -- Verificar políticas para estoque_items
    SELECT COUNT(*) INTO policy_count 
    FROM pg_policies 
    WHERE tablename = 'estoque_items' AND schemaname = 'public';
    
    IF policy_count < 4 THEN
        RAISE NOTICE 'Políticas RLS incompletas para estoque_items. Total encontrado: %', policy_count;
    ELSE
        RAISE NOTICE 'Políticas RLS completas para estoque_items: %', policy_count;
    END IF;
    
    -- Verificar políticas para fornecedor_transactions
    SELECT COUNT(*) INTO policy_count 
    FROM pg_policies 
    WHERE tablename = 'fornecedor_transactions' AND schemaname = 'public';
    
    IF policy_count < 4 THEN
        RAISE NOTICE 'Políticas RLS incompletas para fornecedor_transactions. Total encontrado: %', policy_count;
    ELSE
        RAISE NOTICE 'Políticas RLS completas para fornecedor_transactions: %', policy_count;
    END IF;
    
    -- Verificar políticas para usuarios
    SELECT COUNT(*) INTO policy_count 
    FROM pg_policies 
    WHERE tablename = 'usuarios' AND schemaname = 'public';
    
    IF policy_count < 4 THEN
        RAISE NOTICE 'Políticas RLS incompletas para usuarios. Total encontrado: %', policy_count;
    ELSE
        RAISE NOTICE 'Políticas RLS completas para usuarios: %', policy_count;
    END IF;
END $$;

-- 4. LIMPEZA DE DADOS ÓRFÃOS
SELECT 'VERIFICANDO DADOS ÓRFÃOS' as acao;

-- Apenas reportar dados órfãos (não deletar automaticamente)
DO $$
DECLARE
    orphan_count INTEGER;
BEGIN
    -- Verificar órfãos em cliente_transactions
    SELECT COUNT(*) INTO orphan_count
    FROM cliente_transactions ct
    WHERE NOT EXISTS (SELECT 1 FROM usuarios u WHERE u.id = ct.usuario_id);
    
    IF orphan_count > 0 THEN
        RAISE NOTICE 'Encontrados % registos órfãos em cliente_transactions', orphan_count;
    END IF;
    
    -- Verificar órfãos em estoque_items
    SELECT COUNT(*) INTO orphan_count
    FROM estoque_items ei
    WHERE NOT EXISTS (SELECT 1 FROM usuarios u WHERE u.id = ei.usuario_id);
    
    IF orphan_count > 0 THEN
        RAISE NOTICE 'Encontrados % registos órfãos em estoque_items', orphan_count;
    END IF;
    
    -- Verificar órfãos em fornecedor_transactions
    SELECT COUNT(*) INTO orphan_count
    FROM fornecedor_transactions ft
    WHERE NOT EXISTS (SELECT 1 FROM usuarios u WHERE u.id = ft.usuario_id);
    
    IF orphan_count > 0 THEN
        RAISE NOTICE 'Encontrados % registos órfãos em fornecedor_transactions', orphan_count;
    END IF;
END $$;

-- 5. RESUMO DAS CORREÇÕES
SELECT 'RESUMO DAS CORREÇÕES APLICADAS' as acao;

SELECT 
    'Correções aplicadas com sucesso' as resultado,
    NOW() as timestamp_execucao;

-- Configurar políticas RLS para todas as tabelas
-- Este script deve ser executado no editor SQL do Supabase

-- Políticas para caixa_transactions
ALTER TABLE caixa_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on caixa_transactions" ON caixa_transactions
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para caixa_items
ALTER TABLE caixa_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on caixa_items" ON caixa_items
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para estoque_movimentacoes
ALTER TABLE estoque_movimentacoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on estoque_movimentacoes" ON estoque_movimentacoes
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para estoque_produtos
ALTER TABLE estoque_produtos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on estoque_produtos" ON estoque_produtos
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para cliente_transactions
ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on cliente_transactions" ON cliente_transactions
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para clientes
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on clientes" ON clientes
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para fornecedor_transactions
ALTER TABLE fornecedor_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on fornecedor_transactions" ON fornecedor_transactions
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para fornecedores
ALTER TABLE fornecedores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on fornecedores" ON fornecedores
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para transferencias
ALTER TABLE transferencias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on transferencias" ON transferencias
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para pagamentos
ALTER TABLE pagamentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on pagamentos" ON pagamentos
FOR ALL USING (true) WITH CHECK (true);

-- Políticas para metas (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metas') THEN
        ALTER TABLE metas ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Allow all operations on metas" ON metas
        FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

-- Políticas para metas_pagamentos
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metas_pagamentos') THEN
        ALTER TABLE metas_pagamentos ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Allow all operations on metas_pagamentos" ON metas_pagamentos
        FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

-- Políticas para outras tabelas de metas
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metas_estoque') THEN
        ALTER TABLE metas_estoque ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Allow all operations on metas_estoque" ON metas_estoque
        FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metas_clientes') THEN
        ALTER TABLE metas_clientes ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Allow all operations on metas_clientes" ON metas_clientes
        FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metas_fornecedores') THEN
        ALTER TABLE metas_fornecedores ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Allow all operations on metas_fornecedores" ON metas_fornecedores
        FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metas_transferencias') THEN
        ALTER TABLE metas_transferencias ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Allow all operations on metas_transferencias" ON metas_transferencias
        FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

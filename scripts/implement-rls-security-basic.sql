-- Script RLS Básico para OrganizeBiz
-- Implementa isolamento de dados por usuário usando auth.uid()

-- Habilitar RLS nas tabelas principais
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;

-- Política para tabela usuarios - usuário só vê seu próprio registro
CREATE POLICY "usuarios_policy" ON usuarios
    FOR ALL USING (id = auth.uid());

-- Verificar e habilitar RLS para tabelas de transações (se existirem)
DO $$
BEGIN
    -- Caixa Transações
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'caixa_transacoes') THEN
        ALTER TABLE caixa_transacoes ENABLE ROW LEVEL SECURITY;
        
        -- Verificar se a coluna usuario_id existe
        IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'caixa_transacoes' AND column_name = 'usuario_id') THEN
            CREATE POLICY "caixa_transacoes_policy" ON caixa_transacoes
                FOR ALL USING (usuario_id = auth.uid());
        END IF;
    END IF;

    -- Estoque Transações
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'estoque_transacoes') THEN
        ALTER TABLE estoque_transacoes ENABLE ROW LEVEL SECURITY;
        
        IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'estoque_transacoes' AND column_name = 'usuario_id') THEN
            CREATE POLICY "estoque_transacoes_policy" ON estoque_transacoes
                FOR ALL USING (usuario_id = auth.uid());
        END IF;
    END IF;

    -- Cliente Transações
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cliente_transacoes') THEN
        ALTER TABLE cliente_transacoes ENABLE ROW LEVEL SECURITY;
        
        IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'cliente_transacoes' AND column_name = 'usuario_id') THEN
            CREATE POLICY "cliente_transacoes_policy" ON cliente_transacoes
                FOR ALL USING (usuario_id = auth.uid());
        END IF;
    END IF;

    -- Produtos
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'produtos') THEN
        ALTER TABLE produtos ENABLE ROW LEVEL SECURITY;
        
        IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'produtos' AND column_name = 'usuario_id') THEN
            CREATE POLICY "produtos_policy" ON produtos
                FOR ALL USING (usuario_id = auth.uid());
        END IF;
    END IF;

    -- Clientes
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'clientes') THEN
        ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
        
        IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'clientes' AND column_name = 'usuario_id') THEN
            CREATE POLICY "clientes_policy" ON clientes
                FOR ALL USING (usuario_id = auth.uid());
        END IF;
    END IF;

    -- Orçamentos
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'orcamentos') THEN
        ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;
        
        IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'orcamentos' AND column_name = 'usuario_id') THEN
            CREATE POLICY "orcamentos_policy" ON orcamentos
                FOR ALL USING (usuario_id = auth.uid());
        END IF;
    END IF;

    -- Trabalhadores
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'trabalhadores') THEN
        ALTER TABLE trabalhadores ENABLE ROW LEVEL SECURITY;
        
        IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'trabalhadores' AND column_name = 'usuario_id') THEN
            CREATE POLICY "trabalhadores_policy" ON trabalhadores
                FOR ALL USING (usuario_id = auth.uid());
        END IF;
    END IF;

END $$;

-- Função para definir usuario_id automaticamente em inserções
CREATE OR REPLACE FUNCTION set_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.usuario_id = auth.uid();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar trigger nas tabelas que têm usuario_id
DO $$
BEGIN
    -- Caixa Transações
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'caixa_transacoes' AND column_name = 'usuario_id') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_caixa ON caixa_transacoes;
        CREATE TRIGGER set_usuario_id_caixa
            BEFORE INSERT ON caixa_transacoes
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;

    -- Estoque Transações
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'estoque_transacoes' AND column_name = 'usuario_id') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_estoque ON estoque_transacoes;
        CREATE TRIGGER set_usuario_id_estoque
            BEFORE INSERT ON estoque_transacoes
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;

    -- Cliente Transações
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'cliente_transacoes' AND column_name = 'usuario_id') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_cliente ON cliente_transacoes;
        CREATE TRIGGER set_usuario_id_cliente
            BEFORE INSERT ON cliente_transacoes
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;

    -- Produtos
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'produtos' AND column_name = 'usuario_id') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_produtos ON produtos;
        CREATE TRIGGER set_usuario_id_produtos
            BEFORE INSERT ON produtos
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;

    -- Clientes
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'clientes' AND column_name = 'usuario_id') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_clientes ON clientes;
        CREATE TRIGGER set_usuario_id_clientes
            BEFORE INSERT ON clientes
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;

    -- Orçamentos
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'orcamentos' AND column_name = 'usuario_id') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_orcamentos ON orcamentos;
        CREATE TRIGGER set_usuario_id_orcamentos
            BEFORE INSERT ON orcamentos
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;

    -- Trabalhadores
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'trabalhadores' AND column_name = 'usuario_id') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_trabalhadores ON trabalhadores;
        CREATE TRIGGER set_usuario_id_trabalhadores
            BEFORE INSERT ON trabalhadores
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;

END $$;

-- Resultado final
SELECT 
    'RLS BÁSICO IMPLEMENTADO COM SUCESSO!' as status,
    'Isolamento de dados por usuário ativado nas tabelas existentes' as resultado;

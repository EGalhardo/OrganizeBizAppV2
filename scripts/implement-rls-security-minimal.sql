-- =====================================================
-- IMPLEMENTAÇÃO RLS MÍNIMA - APENAS TABELAS EXISTENTES
-- =====================================================

-- Habilitar RLS nas tabelas principais que sabemos que existem
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE caixa_transacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE estoque_transacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE cliente_transacoes ENABLE ROW LEVEL SECURITY;

-- Verificar se outras tabelas existem antes de habilitar RLS
DO $$
BEGIN
    -- Habilitar RLS apenas se as tabelas existirem
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metas') THEN
        ALTER TABLE metas ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'orcamentos') THEN
        ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'trabalhadores') THEN
        ALTER TABLE trabalhadores ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'convites') THEN
        ALTER TABLE convites ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- =====================================================
-- POLÍTICAS RLS BÁSICAS
-- =====================================================

-- Política para tabela usuarios
DROP POLICY IF EXISTS "usuarios_policy" ON usuarios;
CREATE POLICY "usuarios_policy" ON usuarios
    FOR ALL USING (auth.uid() = id);

-- Política para caixa_transacoes
DROP POLICY IF EXISTS "caixa_transacoes_policy" ON caixa_transacoes;
CREATE POLICY "caixa_transacoes_policy" ON caixa_transacoes
    FOR ALL USING (auth.uid() = usuario_id);

-- Política para estoque_transacoes
DROP POLICY IF EXISTS "estoque_transacoes_policy" ON estoque_transacoes;
CREATE POLICY "estoque_transacoes_policy" ON estoque_transacoes
    FOR ALL USING (auth.uid() = usuario_id);

-- Política para cliente_transacoes
DROP POLICY IF EXISTS "cliente_transacoes_policy" ON cliente_transacoes;
CREATE POLICY "cliente_transacoes_policy" ON cliente_transacoes
    FOR ALL USING (auth.uid() = usuario_id);

-- Políticas condicionais para outras tabelas
DO $$
BEGIN
    -- Política para metas (se existir)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metas') THEN
        DROP POLICY IF EXISTS "metas_policy" ON metas;
        CREATE POLICY "metas_policy" ON metas
            FOR ALL USING (auth.uid() = usuario_id);
    END IF;
    
    -- Política para orcamentos (se existir)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'orcamentos') THEN
        DROP POLICY IF EXISTS "orcamentos_policy" ON orcamentos;
        CREATE POLICY "orcamentos_policy" ON orcamentos
            FOR ALL USING (auth.uid() = usuario_id);
    END IF;
    
    -- Política para trabalhadores (se existir)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'trabalhadores') THEN
        DROP POLICY IF EXISTS "trabalhadores_policy" ON trabalhadores;
        CREATE POLICY "trabalhadores_policy" ON trabalhadores
            FOR ALL USING (
                auth.uid() IN (
                    SELECT id FROM usuarios WHERE codigo_empresa = (
                        SELECT codigo_empresa FROM usuarios WHERE id = auth.uid()
                    )
                )
            );
    END IF;
    
    -- Política para convites (se existir)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'convites') THEN
        DROP POLICY IF EXISTS "convites_policy" ON convites;
        CREATE POLICY "convites_policy" ON convites
            FOR ALL USING (
                auth.uid() IN (
                    SELECT id FROM usuarios WHERE codigo_empresa = (
                        SELECT codigo_empresa FROM usuarios WHERE id = auth.uid()
                    )
                )
            );
    END IF;
END $$;

-- =====================================================
-- TRIGGERS PARA DEFINIR USUARIO_ID AUTOMATICAMENTE
-- =====================================================

-- Função para definir usuario_id
CREATE OR REPLACE FUNCTION set_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.usuario_id = auth.uid();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers para as tabelas principais
DROP TRIGGER IF EXISTS set_usuario_id_trigger ON caixa_transacoes;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON caixa_transacoes
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON estoque_transacoes;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON estoque_transacoes
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON cliente_transacoes;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON cliente_transacoes
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

-- Triggers condicionais para outras tabelas
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metas') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_trigger ON metas;
        CREATE TRIGGER set_usuario_id_trigger
            BEFORE INSERT ON metas
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'orcamentos') THEN
        DROP TRIGGER IF EXISTS set_usuario_id_trigger ON orcamentos;
        CREATE TRIGGER set_usuario_id_trigger
            BEFORE INSERT ON orcamentos
            FOR EACH ROW EXECUTE FUNCTION set_usuario_id();
    END IF;
END $$;

-- =====================================================
-- RESULTADO FINAL
-- =====================================================
SELECT 
    'RLS IMPLEMENTADO COM SUCESSO!' as status,
    'Políticas básicas de isolamento por usuário aplicadas' as resultado;

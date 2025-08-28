-- Implementação completa de políticas RLS (Row Level Security) para OrganizeBiz
-- Baseado na estrutura real das tabelas existentes

-- Função auxiliar para obter o usuário atual
CREATE OR REPLACE FUNCTION get_current_user_empresa()
RETURNS TEXT AS $$
BEGIN
    RETURN (
        SELECT codigo_empresa 
        FROM usuarios 
        WHERE id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar se usuário é empreendedor
CREATE OR REPLACE FUNCTION is_empreendedor()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM usuarios 
        WHERE id = auth.uid() 
        AND tipo_usuario = 'empreendedor'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar se usuário é trabalhador
CREATE OR REPLACE FUNCTION is_trabalhador()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM trabalhadores 
        WHERE user_id = auth.uid() 
        AND status = 'ativo'
        AND deleted_at IS NULL
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar permissão específica do trabalhador
CREATE OR REPLACE FUNCTION trabalhador_tem_permissao(modulo_nome TEXT, acao_nome TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM trabalhadores t
        JOIN trabalhador_permissoes tp ON t.id = tp.trabalhador_id
        JOIN permissoes p ON tp.permissao_id = p.id
        WHERE t.user_id = auth.uid()
        AND t.status = 'ativo'
        AND t.deleted_at IS NULL
        AND p.modulo = modulo_nome
        AND p.acao = acao_nome
        AND tp.concedida = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- HABILITAR RLS EM TODAS AS TABELAS PRINCIPAIS
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE caixa_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE estoque_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transferencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE metas ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamento_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE funcoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhador_permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhador_historico ENABLE ROW LEVEL SECURITY;
ALTER TABLE convites ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- POLÍTICAS PARA TABELA USUARIOS
DROP POLICY IF EXISTS "usuarios_select_policy" ON usuarios;
CREATE POLICY "usuarios_select_policy" ON usuarios
    FOR SELECT USING (id = auth.uid());

DROP POLICY IF EXISTS "usuarios_update_policy" ON usuarios;
CREATE POLICY "usuarios_update_policy" ON usuarios
    FOR UPDATE USING (id = auth.uid());

-- POLÍTICAS PARA TABELA EMPRESAS
DROP POLICY IF EXISTS "empresas_select_policy" ON empresas;
CREATE POLICY "empresas_select_policy" ON empresas
    FOR SELECT USING (
        codigo = get_current_user_empresa()
    );

DROP POLICY IF EXISTS "empresas_update_policy" ON empresas;
CREATE POLICY "empresas_update_policy" ON empresas
    FOR UPDATE USING (
        codigo = get_current_user_empresa() AND is_empreendedor()
    );

-- POLÍTICAS PARA TABELA PRODUTOS
DROP POLICY IF EXISTS "produtos_select_policy" ON produtos;
CREATE POLICY "produtos_select_policy" ON produtos
    FOR SELECT USING (
        usuario_id IN (
            SELECT id FROM usuarios WHERE codigo_empresa = get_current_user_empresa()
        ) OR (
            is_trabalhador() AND trabalhador_tem_permissao('estoque', 'visualizar')
        )
    );

DROP POLICY IF EXISTS "produtos_insert_policy" ON produtos;
CREATE POLICY "produtos_insert_policy" ON produtos
    FOR INSERT WITH CHECK (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('estoque', 'criar'))
    );

DROP POLICY IF EXISTS "produtos_update_policy" ON produtos;
CREATE POLICY "produtos_update_policy" ON produtos
    FOR UPDATE USING (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('estoque', 'editar'))
    );

DROP POLICY IF EXISTS "produtos_delete_policy" ON produtos;
CREATE POLICY "produtos_delete_policy" ON produtos
    FOR DELETE USING (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('estoque', 'excluir'))
    );

-- POLÍTICAS PARA TABELA CLIENTES
DROP POLICY IF EXISTS "clientes_select_policy" ON clientes;
CREATE POLICY "clientes_select_policy" ON clientes
    FOR SELECT USING (
        usuario_id IN (
            SELECT id FROM usuarios WHERE codigo_empresa = get_current_user_empresa()
        ) OR (
            is_trabalhador() AND trabalhador_tem_permissao('clientes', 'visualizar')
        )
    );

DROP POLICY IF EXISTS "clientes_insert_policy" ON clientes;
CREATE POLICY "clientes_insert_policy" ON clientes
    FOR INSERT WITH CHECK (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('clientes', 'criar'))
    );

DROP POLICY IF EXISTS "clientes_update_policy" ON clientes;
CREATE POLICY "clientes_update_policy" ON clientes
    FOR UPDATE USING (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('clientes', 'editar'))
    );

DROP POLICY IF EXISTS "clientes_delete_policy" ON clientes;
CREATE POLICY "clientes_delete_policy" ON clientes
    FOR DELETE USING (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('clientes', 'excluir'))
    );

-- POLÍTICAS PARA TABELA FORNECEDORES
DROP POLICY IF EXISTS "fornecedores_select_policy" ON fornecedores;
CREATE POLICY "fornecedores_select_policy" ON fornecedores
    FOR SELECT USING (
        usuario_id IN (
            SELECT id FROM usuarios WHERE codigo_empresa = get_current_user_empresa()
        ) OR (
            is_trabalhador() AND trabalhador_tem_permissao('fornecedores', 'visualizar')
        )
    );

DROP POLICY IF EXISTS "fornecedores_insert_policy" ON fornecedores;
CREATE POLICY "fornecedores_insert_policy" ON fornecedores
    FOR INSERT WITH CHECK (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('fornecedores', 'criar'))
    );

DROP POLICY IF EXISTS "fornecedores_update_policy" ON fornecedores;
CREATE POLICY "fornecedores_update_policy" ON fornecedores
    FOR UPDATE USING (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('fornecedores', 'editar'))
    );

DROP POLICY IF EXISTS "fornecedores_delete_policy" ON fornecedores;
CREATE POLICY "fornecedores_delete_policy" ON fornecedores
    FOR DELETE USING (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('fornecedores', 'excluir'))
    );

-- POLÍTICAS PARA TRANSAÇÕES DE CAIXA
DROP POLICY IF EXISTS "caixa_transactions_select_policy" ON caixa_transactions;
CREATE POLICY "caixa_transactions_select_policy" ON caixa_transactions
    FOR SELECT USING (
        usuario_id IN (
            SELECT id FROM usuarios WHERE codigo_empresa = get_current_user_empresa()
        ) OR (
            is_trabalhador() AND trabalhador_tem_permissao('caixa', 'visualizar')
        )
    );

DROP POLICY IF EXISTS "caixa_transactions_insert_policy" ON caixa_transactions;
CREATE POLICY "caixa_transactions_insert_policy" ON caixa_transactions
    FOR INSERT WITH CHECK (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('caixa', 'criar'))
    );

DROP POLICY IF EXISTS "caixa_transactions_update_policy" ON caixa_transactions;
CREATE POLICY "caixa_transactions_update_policy" ON caixa_transactions
    FOR UPDATE USING (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('caixa', 'editar'))
    );

DROP POLICY IF EXISTS "caixa_transactions_delete_policy" ON caixa_transactions;
CREATE POLICY "caixa_transactions_delete_policy" ON caixa_transactions
    FOR DELETE USING (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('caixa', 'excluir'))
    );

-- POLÍTICAS PARA TRANSAÇÕES DE ESTOQUE
DROP POLICY IF EXISTS "estoque_transactions_select_policy" ON estoque_transactions;
CREATE POLICY "estoque_transactions_select_policy" ON estoque_transactions
    FOR SELECT USING (
        usuario_id IN (
            SELECT id FROM usuarios WHERE codigo_empresa = get_current_user_empresa()
        ) OR (
            is_trabalhador() AND trabalhador_tem_permissao('estoque', 'visualizar')
        )
    );

DROP POLICY IF EXISTS "estoque_transactions_insert_policy" ON estoque_transactions;
CREATE POLICY "estoque_transactions_insert_policy" ON estoque_transactions
    FOR INSERT WITH CHECK (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('estoque', 'movimentar'))
    );

-- POLÍTICAS PARA TRANSFERÊNCIAS
DROP POLICY IF EXISTS "transferencias_select_policy" ON transferencias;
CREATE POLICY "transferencias_select_policy" ON transferencias
    FOR SELECT USING (
        usuario_id IN (
            SELECT id FROM usuarios WHERE codigo_empresa = get_current_user_empresa()
        ) OR (
            is_trabalhador() AND trabalhador_tem_permissao('transferencias', 'visualizar')
        )
    );

DROP POLICY IF EXISTS "transferencias_insert_policy" ON transferencias;
CREATE POLICY "transferencias_insert_policy" ON transferencias
    FOR INSERT WITH CHECK (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('transferencias', 'criar'))
    );

-- POLÍTICAS PARA PAGAMENTOS
DROP POLICY IF EXISTS "pagamentos_select_policy" ON pagamentos;
CREATE POLICY "pagamentos_select_policy" ON pagamentos
    FOR SELECT USING (
        usuario_id IN (
            SELECT id FROM usuarios WHERE codigo_empresa = get_current_user_empresa()
        ) OR (
            is_trabalhador() AND trabalhador_tem_permissao('pagamentos', 'visualizar')
        )
    );

DROP POLICY IF EXISTS "pagamentos_insert_policy" ON pagamentos;
CREATE POLICY "pagamentos_insert_policy" ON pagamentos
    FOR INSERT WITH CHECK (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('pagamentos', 'criar'))
    );

-- POLÍTICAS PARA METAS
DROP POLICY IF EXISTS "metas_select_policy" ON metas;
CREATE POLICY "metas_select_policy" ON metas
    FOR SELECT USING (
        usuario_id IN (
            SELECT id FROM usuarios WHERE codigo_empresa = get_current_user_empresa()
        ) OR (
            is_trabalhador() AND trabalhador_tem_permissao('metas', 'visualizar')
        )
    );

DROP POLICY IF EXISTS "metas_insert_policy" ON metas;
CREATE POLICY "metas_insert_policy" ON metas
    FOR INSERT WITH CHECK (
        (is_empreendedor() AND usuario_id = auth.uid()) OR
        (is_trabalhador() AND trabalhador_tem_permissao('metas', 'criar'))
    );

-- POLÍTICAS PARA TRABALHADORES (apenas empreendedores podem gerenciar)
DROP POLICY IF EXISTS "trabalhadores_select_policy" ON trabalhadores;
CREATE POLICY "trabalhadores_select_policy" ON trabalhadores
    FOR SELECT USING (
        is_empreendedor() OR user_id = auth.uid()
    );

DROP POLICY IF EXISTS "trabalhadores_insert_policy" ON trabalhadores;
CREATE POLICY "trabalhadores_insert_policy" ON trabalhadores
    FOR INSERT WITH CHECK (is_empreendedor());

DROP POLICY IF EXISTS "trabalhadores_update_policy" ON trabalhadores;
CREATE POLICY "trabalhadores_update_policy" ON trabalhadores
    FOR UPDATE USING (is_empreendedor());

DROP POLICY IF EXISTS "trabalhadores_delete_policy" ON trabalhadores;
CREATE POLICY "trabalhadores_delete_policy" ON trabalhadores
    FOR DELETE USING (is_empreendedor());

-- POLÍTICAS PARA PERMISSÕES (apenas empreendedores podem gerenciar)
DROP POLICY IF EXISTS "permissoes_select_policy" ON permissoes;
CREATE POLICY "permissoes_select_policy" ON permissoes
    FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "trabalhador_permissoes_select_policy" ON trabalhador_permissoes;
CREATE POLICY "trabalhador_permissoes_select_policy" ON trabalhador_permissoes
    FOR SELECT USING (
        is_empreendedor() OR 
        EXISTS (SELECT 1 FROM trabalhadores WHERE id = trabalhador_id AND user_id = auth.uid())
    );

DROP POLICY IF EXISTS "trabalhador_permissoes_insert_policy" ON trabalhador_permissoes;
CREATE POLICY "trabalhador_permissoes_insert_policy" ON trabalhador_permissoes
    FOR INSERT WITH CHECK (is_empreendedor());

DROP POLICY IF EXISTS "trabalhador_permissoes_update_policy" ON trabalhador_permissoes;
CREATE POLICY "trabalhador_permissoes_update_policy" ON trabalhador_permissoes
    FOR UPDATE USING (is_empreendedor());

DROP POLICY IF EXISTS "trabalhador_permissoes_delete_policy" ON trabalhador_permissoes;
CREATE POLICY "trabalhador_permissoes_delete_policy" ON trabalhador_permissoes
    FOR DELETE USING (is_empreendedor());

-- POLÍTICAS PARA CONVITES (apenas empreendedores podem gerenciar)
DROP POLICY IF EXISTS "convites_select_policy" ON convites;
CREATE POLICY "convites_select_policy" ON convites
    FOR SELECT USING (is_empreendedor() OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "convites_insert_policy" ON convites;
CREATE POLICY "convites_insert_policy" ON convites
    FOR INSERT WITH CHECK (is_empreendedor());

-- POLÍTICAS PARA AUDIT LOGS (apenas leitura para usuários autenticados)
DROP POLICY IF EXISTS "audit_logs_select_policy" ON audit_logs;
CREATE POLICY "audit_logs_select_policy" ON audit_logs
    FOR SELECT USING (
        usuario_id IN (
            SELECT id FROM usuarios WHERE codigo_empresa = get_current_user_empresa()
        )
    );

DROP POLICY IF EXISTS "audit_logs_insert_policy" ON audit_logs;
CREATE POLICY "audit_logs_insert_policy" ON audit_logs
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- TRIGGERS PARA DEFINIR AUTOMATICAMENTE O USUARIO_ID
CREATE OR REPLACE FUNCTION set_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.usuario_id IS NULL THEN
        NEW.usuario_id = auth.uid();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar trigger em tabelas que precisam de usuario_id automático
DROP TRIGGER IF EXISTS set_usuario_id_trigger ON produtos;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON produtos
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON clientes;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON clientes
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON fornecedores;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON fornecedores
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON caixa_transactions;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON caixa_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON estoque_transactions;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON estoque_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON transferencias;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON transferencias
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON pagamentos;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON pagamentos
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

DROP TRIGGER IF EXISTS set_usuario_id_trigger ON metas;
CREATE TRIGGER set_usuario_id_trigger
    BEFORE INSERT ON metas
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

-- FUNÇÃO PARA AUDITORIA AUTOMÁTICA
CREATE OR REPLACE FUNCTION log_audit_trail()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (
        tabela,
        operacao,
        registro_id,
        dados_anteriores,
        dados_novos,
        usuario_id
    ) VALUES (
        TG_TABLE_NAME,
        TG_OP,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END,
        auth.uid()
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar auditoria em tabelas críticas
DROP TRIGGER IF EXISTS audit_trigger ON produtos;
CREATE TRIGGER audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON produtos
    FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

DROP TRIGGER IF EXISTS audit_trigger ON caixa_transactions;
CREATE TRIGGER audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON caixa_transactions
    FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

DROP TRIGGER IF EXISTS audit_trigger ON transferencias;
CREATE TRIGGER audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON transferencias
    FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

DROP TRIGGER IF EXISTS audit_trigger ON pagamentos;
CREATE TRIGGER audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON pagamentos
    FOR EACH ROW EXECUTE FUNCTION log_audit_trail();

-- GRANT PERMISSIONS
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

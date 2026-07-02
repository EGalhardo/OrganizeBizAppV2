-- =====================================================
-- SISTEMA RLS COMPLETO - ORGANIZEBIZ
-- Implementação de Row Level Security para isolamento absoluto de dados
-- =====================================================

-- Habilitar RLS em todas as tabelas principais
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE caixa_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE estoque_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transferencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE metas ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE convites ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhador_permissoes ENABLE ROW LEVEL SECURITY;

-- Habilitar RLS em tabelas opcionais (se existirem)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'subscriptions') THEN
        ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'affiliates') THEN
        ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'affiliate_commissions') THEN
        ALTER TABLE affiliate_commissions ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance_entries') THEN
        ALTER TABLE balance_entries ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance_summaries') THEN
        ALTER TABLE balance_summaries ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'automation_rules') THEN
        ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'automation_logs') THEN
        ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'audit_logs') THEN
        ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- =====================================================
-- POLÍTICAS RLS PARA TABELA USUARIOS
-- =====================================================

-- Política para usuários verem apenas seus próprios dados
CREATE POLICY usuarios_isolation_policy ON usuarios
    FOR ALL USING (id = auth.uid());

-- =====================================================
-- POLÍTICAS RLS PARA TRANSAÇÕES
-- =====================================================

-- Caixa Transactions
CREATE POLICY caixa_isolation_policy ON caixa_transactions
    FOR ALL USING (usuario_id = auth.uid());

-- Estoque Transactions  
CREATE POLICY estoque_isolation_policy ON estoque_transactions
    FOR ALL USING (usuario_id = auth.uid());

-- Cliente Transactions
CREATE POLICY cliente_isolation_policy ON cliente_transactions
    FOR ALL USING (usuario_id = auth.uid());

-- Transferências
CREATE POLICY transferencias_isolation_policy ON transferencias
    FOR ALL USING (usuario_id = auth.uid());

-- Pagamentos
CREATE POLICY pagamentos_isolation_policy ON pagamentos
    FOR ALL USING (usuario_id = auth.uid());

-- Metas
CREATE POLICY metas_isolation_policy ON metas
    FOR ALL USING (usuario_id = auth.uid());

-- =====================================================
-- POLÍTICAS RLS PARA SISTEMA DE TRABALHADORES
-- =====================================================

-- Trabalhadores - Empreendedor vê todos, trabalhador vê apenas próprios dados
CREATE POLICY trabalhadores_policy ON trabalhadores
    FOR ALL USING (
        -- Empreendedor vê todos os trabalhadores da sua empresa
        EXISTS (
            SELECT 1 FROM usuarios 
            WHERE id = auth.uid() 
            AND tipo_usuario = 'empreendedor'
            AND codigo_empresa = trabalhadores.codigo_empresa
        )
        OR
        -- Trabalhador vê apenas seus próprios dados
        usuario_id = auth.uid()
    );

-- Convites - Apenas empreendedor pode gerenciar
CREATE POLICY convites_policy ON convites
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM usuarios 
            WHERE id = auth.uid() 
            AND tipo_usuario = 'empreendedor'
            AND codigo_empresa = convites.codigo_empresa
        )
    );

-- Permissões - Apenas empreendedor pode gerenciar
CREATE POLICY permissoes_policy ON permissoes
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM usuarios 
            WHERE id = auth.uid() 
            AND tipo_usuario = 'empreendedor'
        )
    );

-- Trabalhador Permissões - Empreendedor gerencia, trabalhador visualiza próprias
CREATE POLICY trabalhador_permissoes_policy ON trabalhador_permissoes
    FOR ALL USING (
        -- Empreendedor vê todas as permissões da sua empresa
        EXISTS (
            SELECT 1 FROM usuarios u
            JOIN trabalhadores t ON t.codigo_empresa = u.codigo_empresa
            WHERE u.id = auth.uid() 
            AND u.tipo_usuario = 'empreendedor'
            AND t.id = trabalhador_permissoes.trabalhador_id
        )
        OR
        -- Trabalhador vê apenas suas próprias permissões
        EXISTS (
            SELECT 1 FROM trabalhadores 
            WHERE id = trabalhador_permissoes.trabalhador_id
            AND usuario_id = auth.uid()
        )
    );

-- =====================================================
-- POLÍTICAS RLS PARA TABELAS OPCIONAIS
-- =====================================================

-- Subscriptions (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'subscriptions') THEN
        EXECUTE 'CREATE POLICY subscriptions_isolation_policy ON subscriptions
                 FOR ALL USING (user_id = auth.uid())';
    END IF;
END $$;

-- Affiliates (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'affiliates') THEN
        EXECUTE 'CREATE POLICY affiliates_isolation_policy ON affiliates
                 FOR ALL USING (user_id = auth.uid())';
    END IF;
END $$;

-- Affiliate Commissions (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'affiliate_commissions') THEN
        EXECUTE 'CREATE POLICY affiliate_commissions_isolation_policy ON affiliate_commissions
                 FOR ALL USING (affiliate_id IN (
                     SELECT id FROM affiliates WHERE user_id = auth.uid()
                 ))';
    END IF;
END $$;

-- Balance Entries (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance_entries') THEN
        EXECUTE 'CREATE POLICY balance_entries_isolation_policy ON balance_entries
                 FOR ALL USING (user_id = auth.uid())';
    END IF;
END $$;

-- Balance Summaries (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance_summaries') THEN
        EXECUTE 'CREATE POLICY balance_summaries_isolation_policy ON balance_summaries
                 FOR ALL USING (user_id = auth.uid())';
    END IF;
END $$;

-- Automation Rules (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'automation_rules') THEN
        EXECUTE 'CREATE POLICY automation_rules_isolation_policy ON automation_rules
                 FOR ALL USING (user_id = auth.uid())';
    END IF;
END $$;

-- Automation Logs (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'automation_logs') THEN
        EXECUTE 'CREATE POLICY automation_logs_isolation_policy ON automation_logs
                 FOR ALL USING (user_id = auth.uid())';
    END IF;
END $$;

-- Audit Logs (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'audit_logs') THEN
        EXECUTE 'CREATE POLICY audit_logs_isolation_policy ON audit_logs
                 FOR ALL USING (user_id = auth.uid())';
    END IF;
END $$;

-- =====================================================
-- TRIGGERS PARA DEFINIR USUARIO_ID AUTOMATICAMENTE
-- =====================================================

-- Função para definir usuario_id automaticamente
CREATE OR REPLACE FUNCTION set_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.usuario_id = auth.uid();
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers para transações
CREATE TRIGGER set_usuario_id_caixa
    BEFORE INSERT ON caixa_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_estoque
    BEFORE INSERT ON estoque_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_cliente
    BEFORE INSERT ON cliente_transactions
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_transferencias
    BEFORE INSERT ON transferencias
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_pagamentos
    BEFORE INSERT ON pagamentos
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

CREATE TRIGGER set_usuario_id_metas
    BEFORE INSERT ON metas
    FOR EACH ROW EXECUTE FUNCTION set_usuario_id();

-- =====================================================
-- FUNÇÃO DE AUDITORIA
-- =====================================================

-- Função para log de auditoria (se tabela audit_logs existir)
CREATE OR REPLACE FUNCTION audit_changes()
RETURNS TRIGGER AS $$
BEGIN
    -- Só executa se a tabela audit_logs existir
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'audit_logs') THEN
        INSERT INTO audit_logs (
            table_name,
            operation,
            old_data,
            new_data,
            user_id,
            created_at
        ) VALUES (
            TG_TABLE_NAME,
            TG_OP,
            CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
            CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END,
            auth.uid(),
            NOW()
        );
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- RESULTADO FINAL
-- =====================================================

SELECT 
    'RLS IMPLEMENTADO COM SUCESSO!' as status,
    'Todas as tabelas principais têm isolamento de dados por usuário' as resultado;

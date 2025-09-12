-- Criar estrutura completa para gestão de trabalhadores
-- Inclui tabelas para trabalhadores, funções, permissões e controle de acesso

-- Tabela de funções/cargos
CREATE TABLE IF NOT EXISTS funcoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao TEXT,
    nivel_hierarquia INTEGER NOT NULL DEFAULT 1, -- 1=mais baixo, 10=mais alto
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de permissões por módulo
CREATE TABLE IF NOT EXISTS permissoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    modulo VARCHAR(50) NOT NULL, -- caixa, estoque, relatorios, orcamentos, etc
    acao VARCHAR(50) NOT NULL, -- visualizar, criar, editar, eliminar
    descricao TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela principal de trabalhadores
CREATE TABLE IF NOT EXISTS trabalhadores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    telefone VARCHAR(20),
    documento VARCHAR(50), -- BI, passaporte, etc
    funcao_id UUID REFERENCES funcoes(id) ON DELETE SET NULL,
    status VARCHAR(20) DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo', 'suspenso', 'demitido')),
    data_admissao DATE,
    data_demissao DATE,
    salario DECIMAL(15,2),
    observacoes TEXT,
    foto_url TEXT,
    endereco TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Tabela de relacionamento trabalhador-permissões
CREATE TABLE IF NOT EXISTS trabalhador_permissoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trabalhador_id UUID REFERENCES trabalhadores(id) ON DELETE CASCADE,
    permissao_id UUID REFERENCES permissoes(id) ON DELETE CASCADE,
    concedida BOOLEAN DEFAULT true,
    concedida_por UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(trabalhador_id, permissao_id)
);

-- Tabela de histórico de alterações de trabalhadores
CREATE TABLE IF NOT EXISTS trabalhador_historico (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trabalhador_id UUID REFERENCES trabalhadores(id) ON DELETE CASCADE,
    campo_alterado VARCHAR(100) NOT NULL,
    valor_anterior TEXT,
    valor_novo TEXT,
    alterado_por UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_trabalhadores_status ON trabalhadores(status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_trabalhadores_funcao ON trabalhadores(funcao_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_trabalhadores_email ON trabalhadores(email) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_trabalhadores_user_id ON trabalhadores(user_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_trabalhador_permissoes_trabalhador ON trabalhador_permissoes(trabalhador_id);
CREATE INDEX IF NOT EXISTS idx_permissoes_modulo ON permissoes(modulo);

-- Inserir funções padrão
INSERT INTO funcoes (nome, descricao, nivel_hierarquia) VALUES
('Administrador', 'Acesso total ao sistema', 10),
('Gerente', 'Gestão de equipe e relatórios', 8),
('Supervisor', 'Supervisão de operações', 6),
('Operador', 'Operações básicas do sistema', 4),
('Estagiário', 'Acesso limitado para aprendizado', 2)
ON CONFLICT (nome) DO NOTHING;

-- Inserir permissões padrão por módulo
INSERT INTO permissoes (modulo, acao, descricao) VALUES
-- Módulo Caixa
('caixa', 'visualizar', 'Visualizar transações do caixa'),
('caixa', 'criar', 'Criar novas transações'),
('caixa', 'editar', 'Editar transações existentes'),
('caixa', 'eliminar', 'Eliminar transações'),

-- Módulo Estoque
('estoque', 'visualizar', 'Visualizar produtos e estoque'),
('estoque', 'criar', 'Adicionar novos produtos'),
('estoque', 'editar', 'Editar produtos existentes'),
('estoque', 'eliminar', 'Eliminar produtos'),

-- Módulo Relatórios
('relatorios', 'visualizar', 'Visualizar relatórios'),
('relatorios', 'exportar', 'Exportar relatórios'),
('relatorios', 'criar', 'Criar relatórios personalizados'),

-- Módulo Orçamentos
('orcamentos', 'visualizar', 'Visualizar orçamentos'),
('orcamentos', 'criar', 'Criar novos orçamentos'),
('orcamentos', 'editar', 'Editar orçamentos'),
('orcamentos', 'aprovar', 'Aprovar orçamentos'),
('orcamentos', 'eliminar', 'Eliminar orçamentos'),

-- Módulo Afiliados
('afiliados', 'visualizar', 'Visualizar sistema de afiliados'),
('afiliados', 'gerenciar', 'Gerenciar afiliados e comissões'),

-- Módulo Trabalhadores
('trabalhadores', 'visualizar', 'Visualizar lista de trabalhadores'),
('trabalhadores', 'criar', 'Adicionar novos trabalhadores'),
('trabalhadores', 'editar', 'Editar dados de trabalhadores'),
('trabalhadores', 'gerenciar_permissoes', 'Gerenciar permissões de trabalhadores'),

-- Módulo Configurações
('configuracoes', 'visualizar', 'Visualizar configurações'),
('configuracoes', 'editar', 'Editar configurações do sistema')
ON CONFLICT DO NOTHING;

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
DROP TRIGGER IF EXISTS update_trabalhadores_updated_at ON trabalhadores;
CREATE TRIGGER update_trabalhadores_updated_at
    BEFORE UPDATE ON trabalhadores
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_funcoes_updated_at ON funcoes;
CREATE TRIGGER update_funcoes_updated_at
    BEFORE UPDATE ON funcoes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Função para registrar histórico de alterações
CREATE OR REPLACE FUNCTION log_trabalhador_changes()
RETURNS TRIGGER AS $$
BEGIN
    -- Registrar alterações nos campos principais
    IF OLD.nome != NEW.nome THEN
        INSERT INTO trabalhador_historico (trabalhador_id, campo_alterado, valor_anterior, valor_novo, alterado_por)
        VALUES (NEW.id, 'nome', OLD.nome, NEW.nome, NEW.created_by);
    END IF;
    
    IF OLD.status != NEW.status THEN
        INSERT INTO trabalhador_historico (trabalhador_id, campo_alterado, valor_anterior, valor_novo, alterado_por)
        VALUES (NEW.id, 'status', OLD.status, NEW.status, NEW.created_by);
    END IF;
    
    IF OLD.funcao_id != NEW.funcao_id OR (OLD.funcao_id IS NULL AND NEW.funcao_id IS NOT NULL) OR (OLD.funcao_id IS NOT NULL AND NEW.funcao_id IS NULL) THEN
        INSERT INTO trabalhador_historico (trabalhador_id, campo_alterado, valor_anterior, valor_novo, alterado_por)
        VALUES (NEW.id, 'funcao_id', OLD.funcao_id::TEXT, NEW.funcao_id::TEXT, NEW.created_by);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para histórico de alterações
DROP TRIGGER IF EXISTS log_trabalhador_changes_trigger ON trabalhadores;
CREATE TRIGGER log_trabalhador_changes_trigger
    AFTER UPDATE ON trabalhadores
    FOR EACH ROW
    EXECUTE FUNCTION log_trabalhador_changes();

-- Políticas RLS (Row Level Security)
ALTER TABLE funcoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhador_permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trabalhador_historico ENABLE ROW LEVEL SECURITY;

-- Políticas para funcoes (todos podem visualizar)
DROP POLICY IF EXISTS "Users can view funcoes" ON funcoes;
CREATE POLICY "Users can view funcoes" ON funcoes
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Políticas para permissoes (todos podem visualizar)
DROP POLICY IF EXISTS "Users can view permissoes" ON permissoes;
CREATE POLICY "Users can view permissoes" ON permissoes
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Políticas para trabalhadores
DROP POLICY IF EXISTS "Users can view trabalhadores" ON trabalhadores;
CREATE POLICY "Users can view trabalhadores" ON trabalhadores
    FOR SELECT USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Users can manage trabalhadores" ON trabalhadores;
CREATE POLICY "Users can manage trabalhadores" ON trabalhadores
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Políticas para trabalhador_permissoes
DROP POLICY IF EXISTS "Users can view trabalhador_permissoes" ON trabalhador_permissoes;
CREATE POLICY "Users can view trabalhador_permissoes" ON trabalhador_permissoes
    FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users can manage trabalhador_permissoes" ON trabalhador_permissoes;
CREATE POLICY "Users can manage trabalhador_permissoes" ON trabalhador_permissoes
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Políticas para trabalhador_historico
DROP POLICY IF EXISTS "Users can view trabalhador_historico" ON trabalhador_historico;
CREATE POLICY "Users can view trabalhador_historico" ON trabalhador_historico
    FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users can insert trabalhador_historico" ON trabalhador_historico;
CREATE POLICY "Users can insert trabalhador_historico" ON trabalhador_historico
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

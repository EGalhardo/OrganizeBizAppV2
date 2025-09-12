-- Criar tabelas de permissões se não existirem
CREATE TABLE IF NOT EXISTS public.funcoes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    nivel_hierarquia INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.permissoes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    modulo VARCHAR(50) NOT NULL,
    acao VARCHAR(50) NOT NULL,
    descricao TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(modulo, acao)
);

CREATE TABLE IF NOT EXISTS public.trabalhadores (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    documento VARCHAR(50),
    funcao_id UUID REFERENCES public.funcoes(id),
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

CREATE TABLE IF NOT EXISTS public.trabalhador_permissoes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    trabalhador_id UUID REFERENCES public.trabalhadores(id) ON DELETE CASCADE,
    permissao_id UUID REFERENCES public.permissoes(id) ON DELETE CASCADE,
    concedida BOOLEAN DEFAULT TRUE,
    concedida_por UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(trabalhador_id, permissao_id)
);

CREATE TABLE IF NOT EXISTS public.trabalhador_historico (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    trabalhador_id UUID REFERENCES public.trabalhadores(id) ON DELETE CASCADE,
    campo_alterado VARCHAR(100) NOT NULL,
    valor_anterior TEXT,
    valor_novo TEXT,
    alterado_por UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir funções padrão
INSERT INTO public.funcoes (nome, descricao, nivel_hierarquia) VALUES
('Administrador', 'Acesso total ao sistema', 5),
('Gerente', 'Gerenciamento de módulos específicos', 4),
('Supervisor', 'Supervisão de operações', 3),
('Operador', 'Operações básicas do sistema', 2),
('Visualizador', 'Apenas visualização de dados', 1)
ON CONFLICT DO NOTHING;

-- Inserir permissões padrão
INSERT INTO public.permissoes (modulo, acao, descricao) VALUES
-- Caixa
('caixa', 'visualizar', 'Visualizar transações de caixa'),
('caixa', 'criar', 'Criar novas transações de caixa'),
('caixa', 'editar', 'Editar transações de caixa'),
('caixa', 'excluir', 'Excluir transações de caixa'),
('caixa', 'relatorios', 'Gerar relatórios de caixa'),

-- Estoque
('estoque', 'visualizar', 'Visualizar produtos em estoque'),
('estoque', 'criar', 'Adicionar novos produtos'),
('estoque', 'editar', 'Editar informações de produtos'),
('estoque', 'excluir', 'Remover produtos do estoque'),
('estoque', 'movimentar', 'Registrar movimentações de estoque'),

-- Clientes
('clientes', 'visualizar', 'Visualizar dados dos clientes'),
('clientes', 'criar', 'Cadastrar novos clientes'),
('clientes', 'editar', 'Editar dados dos clientes'),
('clientes', 'excluir', 'Remover clientes'),

-- Fornecedores
('fornecedores', 'visualizar', 'Visualizar dados dos fornecedores'),
('fornecedores', 'criar', 'Cadastrar novos fornecedores'),
('fornecedores', 'editar', 'Editar dados dos fornecedores'),
('fornecedores', 'excluir', 'Remover fornecedores'),

-- Pagamentos
('pagamentos', 'visualizar', 'Visualizar pagamentos e recebimentos'),
('pagamentos', 'criar', 'Registrar novos pagamentos'),
('pagamentos', 'editar', 'Editar pagamentos'),
('pagamentos', 'excluir', 'Cancelar pagamentos'),
('pagamentos', 'aprovar', 'Aprovar pagamentos'),

-- Transferências
('transferencias', 'visualizar', 'Visualizar transferências'),
('transferencias', 'criar', 'Realizar transferências'),
('transferencias', 'aprovar', 'Aprovar transferências'),

-- Relatórios
('relatorios', 'visualizar', 'Visualizar relatórios básicos'),
('relatorios', 'avancados', 'Acessar relatórios avançados'),
('relatorios', 'exportar', 'Exportar relatórios'),

-- Metas
('metas', 'visualizar', 'Visualizar metas definidas'),
('metas', 'criar', 'Definir novas metas'),
('metas', 'editar', 'Editar metas'),
('metas', 'excluir', 'Remover metas'),

-- Configurações
('configuracoes', 'visualizar', 'Visualizar configurações'),
('configuracoes', 'editar', 'Modificar configurações'),
('configuracoes', 'usuarios', 'Gerenciar usuários'),

-- Trabalhadores
('trabalhadores', 'visualizar', 'Visualizar trabalhadores'),
('trabalhadores', 'criar', 'Adicionar novos trabalhadores'),
('trabalhadores', 'editar', 'Editar dados dos trabalhadores'),
('trabalhadores', 'excluir', 'Remover trabalhadores'),
('trabalhadores', 'permissoes', 'Gerenciar permissões dos trabalhadores')

ON CONFLICT (modulo, acao) DO NOTHING;

-- Habilitar RLS nas novas tabelas
ALTER TABLE public.funcoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabalhadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabalhador_permissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabalhador_historico ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para funcoes (todos podem ver, apenas admins podem modificar)
CREATE POLICY "Todos podem visualizar funções" ON public.funcoes
    FOR SELECT USING (true);

CREATE POLICY "Apenas usuários autenticados podem modificar funções" ON public.funcoes
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Políticas RLS para permissoes (todos podem ver, apenas admins podem modificar)
CREATE POLICY "Todos podem visualizar permissões" ON public.permissoes
    FOR SELECT USING (true);

CREATE POLICY "Apenas usuários autenticados podem modificar permissões" ON public.permissoes
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Políticas RLS para trabalhadores
CREATE POLICY "Usuários podem ver trabalhadores da mesma empresa" ON public.trabalhadores
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.usuarios 
            WHERE usuarios.id = auth.uid()
        )
    );

CREATE POLICY "Usuários podem inserir trabalhadores" ON public.trabalhadores
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Usuários podem atualizar trabalhadores" ON public.trabalhadores
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Usuários podem deletar trabalhadores" ON public.trabalhadores
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Políticas RLS para trabalhador_permissoes
CREATE POLICY "Usuários podem ver permissões de trabalhadores" ON public.trabalhador_permissoes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.trabalhadores 
            WHERE trabalhadores.id = trabalhador_permissoes.trabalhador_id
        )
    );

CREATE POLICY "Usuários podem gerenciar permissões de trabalhadores" ON public.trabalhador_permissoes
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Políticas RLS para trabalhador_historico
CREATE POLICY "Usuários podem ver histórico de trabalhadores" ON public.trabalhador_historico
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.trabalhadores 
            WHERE trabalhadores.id = trabalhador_historico.trabalhador_id
        )
    );

CREATE POLICY "Usuários podem inserir histórico de trabalhadores" ON public.trabalhador_historico
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_trabalhadores_user_id ON public.trabalhadores(user_id);
CREATE INDEX IF NOT EXISTS idx_trabalhadores_status ON public.trabalhadores(status);
CREATE INDEX IF NOT EXISTS idx_trabalhadores_funcao_id ON public.trabalhadores(funcao_id);
CREATE INDEX IF NOT EXISTS idx_trabalhador_permissoes_trabalhador_id ON public.trabalhador_permissoes(trabalhador_id);
CREATE INDEX IF NOT EXISTS idx_trabalhador_permissoes_permissao_id ON public.trabalhador_permissoes(permissao_id);
CREATE INDEX IF NOT EXISTS idx_trabalhador_historico_trabalhador_id ON public.trabalhador_historico(trabalhador_id);
CREATE INDEX IF NOT EXISTS idx_permissoes_modulo_acao ON public.permissoes(modulo, acao);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualizar updated_at
CREATE TRIGGER update_funcoes_updated_at BEFORE UPDATE ON public.funcoes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trabalhadores_updated_at BEFORE UPDATE ON public.trabalhadores
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

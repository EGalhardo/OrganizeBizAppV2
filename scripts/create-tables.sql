-- Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de usuários (perfis)
CREATE TABLE IF NOT EXISTS public.usuarios (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    nome TEXT NOT NULL,
    primeiro_nome TEXT,
    ultimo_nome TEXT,
    telefone TEXT,
    whatsapp TEXT,
    nif TEXT,
    data_nascimento DATE,
    empresa TEXT,
    endereco TEXT,
    foto_perfil TEXT,
    logo_empresa TEXT,
    plano TEXT DEFAULT 'basico',
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de transações de caixa
CREATE TABLE IF NOT EXISTS public.caixa_transactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    data DATE DEFAULT CURRENT_DATE,
    tipo TEXT CHECK (tipo IN ('Receita', 'Despesa')) NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    quantidade INTEGER DEFAULT 1,
    valor_unitario DECIMAL(10,2),
    valor_total DECIMAL(10,2) NOT NULL,
    metodo_pagamento TEXT CHECK (metodo_pagamento IN ('Dinheiro', 'Cartão', 'Digital')) NOT NULL,
    status_pagamento TEXT CHECK (status_pagamento IN ('Pago', 'Não Pago')) DEFAULT 'Pago',
    entidade_devedora TEXT,
    categoria TEXT,
    anexo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de itens de caixa
CREATE TABLE IF NOT EXISTS public.caixa_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    preco_unitario DECIMAL(10,2) NOT NULL,
    categoria TEXT,
    foto TEXT,
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de transações de estoque
CREATE TABLE IF NOT EXISTS public.estoque_transactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    data DATE DEFAULT CURRENT_DATE,
    tipo TEXT CHECK (tipo IN ('EntradaStock', 'SaidaStock')) NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    quantidade INTEGER NOT NULL,
    valor_unitario DECIMAL(10,2),
    valor_total DECIMAL(10,2),
    fornecedor TEXT,
    anexo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de itens de estoque
CREATE TABLE IF NOT EXISTS public.estoque_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    preco_unitario DECIMAL(10,2) NOT NULL,
    quantidade_atual INTEGER DEFAULT 0,
    estoque_minimo INTEGER DEFAULT 0,
    categoria TEXT,
    codigo_barras TEXT,
    foto TEXT,
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de clientes
CREATE TABLE IF NOT EXISTS public.clientes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    nome TEXT NOT NULL,
    email TEXT,
    telefone TEXT,
    whatsapp TEXT,
    endereco TEXT,
    nif TEXT,
    empresa TEXT,
    foto TEXT,
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de transações de clientes
CREATE TABLE IF NOT EXISTS public.cliente_transactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    cliente_id UUID REFERENCES public.clientes(id) ON DELETE CASCADE,
    data DATE DEFAULT CURRENT_DATE,
    tipo TEXT CHECK (tipo IN ('Venda', 'Pagamento', 'Devolução')) NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    quantidade INTEGER DEFAULT 1,
    valor_unitario DECIMAL(10,2),
    valor_total DECIMAL(10,2) NOT NULL,
    metodo_pagamento TEXT CHECK (metodo_pagamento IN ('Dinheiro', 'Cartão', 'Digital')) NOT NULL,
    status_pagamento TEXT CHECK (status_pagamento IN ('Pago', 'Não Pago')) DEFAULT 'Pago',
    anexo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de fornecedores
CREATE TABLE IF NOT EXISTS public.fornecedores (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    nome TEXT NOT NULL,
    email TEXT,
    telefone TEXT,
    whatsapp TEXT,
    endereco TEXT,
    nif TEXT,
    empresa TEXT NOT NULL,
    foto TEXT,
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de transações de fornecedores
CREATE TABLE IF NOT EXISTS public.fornecedor_transactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    fornecedor_id UUID REFERENCES public.fornecedores(id) ON DELETE CASCADE,
    data DATE DEFAULT CURRENT_DATE,
    tipo TEXT CHECK (tipo IN ('Compra', 'Pagamento')) NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    quantidade INTEGER DEFAULT 1,
    valor_unitario DECIMAL(10,2),
    valor_total DECIMAL(10,2) NOT NULL,
    metodo_pagamento TEXT CHECK (metodo_pagamento IN ('Dinheiro', 'Cartão', 'Digital')) NOT NULL,
    status_pagamento TEXT CHECK (status_pagamento IN ('Pago', 'Não Pago')) DEFAULT 'Pago',
    anexo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de orçamentos
CREATE TABLE IF NOT EXISTS public.orcamentos (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    cliente_id UUID REFERENCES public.clientes(id) ON DELETE SET NULL,
    numero_orcamento TEXT UNIQUE NOT NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,
    data_criacao DATE DEFAULT CURRENT_DATE,
    data_validade DATE,
    status TEXT CHECK (status IN ('Rascunho', 'Enviado', 'Aprovado', 'Rejeitado')) DEFAULT 'Rascunho',
    valor_total DECIMAL(10,2) DEFAULT 0,
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de itens de orçamento
CREATE TABLE IF NOT EXISTS public.orcamento_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    orcamento_id UUID REFERENCES public.orcamentos(id) ON DELETE CASCADE NOT NULL,
    produto_id UUID REFERENCES public.estoque_items(id) ON DELETE SET NULL,
    descricao TEXT NOT NULL,
    quantidade INTEGER NOT NULL DEFAULT 1,
    preco_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de metas
CREATE TABLE IF NOT EXISTS public.metas (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    modulo TEXT CHECK (modulo IN ('Caixa', 'Estoque', 'Clientes', 'Fornecedores', 'Pagamentos', 'Transferencias')) NOT NULL,
    tipo TEXT NOT NULL,
    periodo TEXT CHECK (periodo IN ('Diária', 'Semanal', 'Mensal')) NOT NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,
    valor_meta DECIMAL(10,2) NOT NULL,
    valor_atual DECIMAL(10,2) DEFAULT 0,
    data_inicio DATE NOT NULL,
    data_fim DATE NOT NULL,
    status TEXT CHECK (status IN ('Ativa', 'Concluida', 'Pausada')) DEFAULT 'Ativa',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de tarefas agendadas
CREATE TABLE IF NOT EXISTS public.tarefas_agendadas (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,
    data_agendada DATE NOT NULL,
    hora_agendada TIME,
    status TEXT CHECK (status IN ('Pendente', 'Concluída', 'Cancelada')) DEFAULT 'Pendente',
    prioridade TEXT CHECK (prioridade IN ('Baixa', 'Média', 'Alta')) DEFAULT 'Média',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualizar updated_at
CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON public.usuarios FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_caixa_transactions_updated_at BEFORE UPDATE ON public.caixa_transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_caixa_items_updated_at BEFORE UPDATE ON public.caixa_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_estoque_transactions_updated_at BEFORE UPDATE ON public.estoque_transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_estoque_items_updated_at BEFORE UPDATE ON public.estoque_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_clientes_updated_at BEFORE UPDATE ON public.clientes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cliente_transactions_updated_at BEFORE UPDATE ON public.cliente_transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_fornecedores_updated_at BEFORE UPDATE ON public.fornecedores FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_fornecedor_transactions_updated_at BEFORE UPDATE ON public.fornecedor_transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orcamentos_updated_at BEFORE UPDATE ON public.orcamentos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orcamento_items_updated_at BEFORE UPDATE ON public.orcamento_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_metas_updated_at BEFORE UPDATE ON public.metas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tarefas_agendadas_updated_at BEFORE UPDATE ON public.tarefas_agendadas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

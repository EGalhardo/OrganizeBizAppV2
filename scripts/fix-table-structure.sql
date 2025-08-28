-- Script para corrigir estrutura das tabelas clientes e fornecedores
-- Adicionando verificação e correção das colunas que estão causando erro

-- Verificar e adicionar coluna usuario_id na tabela clientes se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'clientes' 
        AND column_name = 'usuario_id'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.clientes 
        ADD COLUMN usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL;
        
        RAISE NOTICE 'Coluna usuario_id adicionada à tabela clientes';
    ELSE
        RAISE NOTICE 'Coluna usuario_id já existe na tabela clientes';
    END IF;
END $$;

-- Verificar e adicionar coluna empresa na tabela fornecedores se não existir
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'fornecedores' 
        AND column_name = 'empresa'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.fornecedores 
        ADD COLUMN empresa TEXT NOT NULL DEFAULT 'Empresa';
        
        RAISE NOTICE 'Coluna empresa adicionada à tabela fornecedores';
    ELSE
        RAISE NOTICE 'Coluna empresa já existe na tabela fornecedores';
    END IF;
END $$;

-- Verificar se as tabelas existem e criar se necessário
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

-- Verificar estrutura das tabelas
SELECT 
    'clientes' as tabela,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'clientes' 
AND table_schema = 'public'
ORDER BY ordinal_position;

SELECT 
    'fornecedores' as tabela,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'fornecedores' 
AND table_schema = 'public'
ORDER BY ordinal_position;

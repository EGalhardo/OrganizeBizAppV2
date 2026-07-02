-- ETAPA 1: Estrutura de Banco + Convites
-- Sistema de convites para trabalhadores no OrganizeBiz

-- Tabela de convites para trabalhadores
CREATE TABLE IF NOT EXISTS public.convites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    email VARCHAR(255) NOT NULL,
    nome VARCHAR(255) NOT NULL,
    telefone VARCHAR(20),
    funcao_id UUID REFERENCES public.funcoes(id) ON DELETE SET NULL,
    data_admissao DATE,
    token VARCHAR(500) UNIQUE NOT NULL, -- JWT token único
    status VARCHAR(20) DEFAULT 'pendente' CHECK (status IN ('pendente', 'aceito', 'expirado', 'cancelado')),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL, -- Expiração do token (7 dias)
    aceito_em TIMESTAMP WITH TIME ZONE,
    trabalhador_id UUID REFERENCES public.trabalhadores(id) ON DELETE SET NULL, -- Referência após aceitar
    created_by UUID REFERENCES auth.users(id) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT unique_email_empresa UNIQUE(empresa_id, email),
    CONSTRAINT valid_expiration CHECK (expires_at > created_at)
);

-- Adicionar campos necessários à tabela usuarios para empresa
ALTER TABLE public.usuarios 
ADD COLUMN IF NOT EXISTS nome_empresa TEXT,
ADD COLUMN IF NOT EXISTS codigo_empresa VARCHAR(10) UNIQUE;

-- Adicionar campos necessários à tabela trabalhadores para convites
ALTER TABLE public.trabalhadores 
ADD COLUMN IF NOT EXISTS empresa_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS convite_id UUID REFERENCES public.convites(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS tipo_usuario VARCHAR(20) DEFAULT 'trabalhador' CHECK (tipo_usuario IN ('empreendedor', 'trabalhador'));

-- Atualizar tabela usuarios para identificar empreendedores
ALTER TABLE public.usuarios 
ADD COLUMN IF NOT EXISTS tipo_usuario VARCHAR(20) DEFAULT 'empreendedor' CHECK (tipo_usuario IN ('empreendedor', 'trabalhador'));

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_convites_empresa ON public.convites(empresa_id);
CREATE INDEX IF NOT EXISTS idx_convites_email ON public.convites(email);
CREATE INDEX IF NOT EXISTS idx_convites_token ON public.convites(token);
CREATE INDEX IF NOT EXISTS idx_convites_status ON public.convites(status);
CREATE INDEX IF NOT EXISTS idx_convites_expires ON public.convites(expires_at);
CREATE INDEX IF NOT EXISTS idx_usuarios_codigo_empresa ON public.usuarios(codigo_empresa) WHERE codigo_empresa IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_trabalhadores_empresa ON public.trabalhadores(empresa_id);

-- Função para gerar código único da empresa
CREATE OR REPLACE FUNCTION generate_empresa_code()
RETURNS TEXT AS $$
DECLARE
    codigo TEXT;
    exists_check INTEGER;
BEGIN
    LOOP
        -- Gerar código de 6 caracteres: ORG + 3 caracteres aleatórios
        codigo := 'ORG' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 3));
        
        -- Verificar se já existe
        SELECT COUNT(*) INTO exists_check 
        FROM public.usuarios 
        WHERE codigo_empresa = codigo;
        
        -- Se não existe, retornar o código
        IF exists_check = 0 THEN
            RETURN codigo;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Função para gerar token JWT único
CREATE OR REPLACE FUNCTION generate_invite_token()
RETURNS TEXT AS $$
DECLARE
    token TEXT;
    exists_check INTEGER;
BEGIN
    LOOP
        -- Gerar token único de 64 caracteres
        token := ENCODE(GEN_RANDOM_BYTES(32), 'hex');
        
        -- Verificar se já existe
        SELECT COUNT(*) INTO exists_check 
        FROM public.convites 
        WHERE token = token;
        
        -- Se não existe, retornar o token
        IF exists_check = 0 THEN
            RETURN token;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Função para expirar convites automaticamente
CREATE OR REPLACE FUNCTION expire_old_invites()
RETURNS VOID AS $$
BEGIN
    UPDATE public.convites 
    SET status = 'expirado', updated_at = NOW()
    WHERE status = 'pendente' 
    AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar updated_at na tabela convites
CREATE TRIGGER update_convites_updated_at
    BEFORE UPDATE ON public.convites
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger para gerar código da empresa automaticamente
CREATE OR REPLACE FUNCTION auto_generate_empresa_code()
RETURNS TRIGGER AS $$
BEGIN
    -- Se é um novo usuário empreendedor e não tem código
    IF NEW.tipo_usuario = 'empreendedor' AND NEW.codigo_empresa IS NULL THEN
        NEW.codigo_empresa := generate_empresa_code();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_empresa_code_trigger
    BEFORE INSERT ON public.usuarios
    FOR EACH ROW
    EXECUTE FUNCTION auto_generate_empresa_code();

-- Políticas RLS para convites
ALTER TABLE public.convites ENABLE ROW LEVEL SECURITY;

-- Empreendedores podem ver e gerenciar seus próprios convites
DROP POLICY IF EXISTS "Empresas can manage their invites" ON public.convites;
CREATE POLICY "Empresas can manage their invites" ON public.convites
    FOR ALL USING (empresa_id = auth.uid());

-- Trabalhadores podem ver convites direcionados a eles (apenas para aceitar)
DROP POLICY IF EXISTS "Workers can view their invites" ON public.convites;
CREATE POLICY "Workers can view their invites" ON public.convites
    FOR SELECT USING (
        status = 'pendente' 
        AND expires_at > NOW()
        AND token IS NOT NULL
    );

-- Atualizar políticas RLS da tabela trabalhadores para incluir empresa_id
DROP POLICY IF EXISTS "Users can view trabalhadores" ON public.trabalhadores;
CREATE POLICY "Users can view trabalhadores" ON public.trabalhadores
    FOR SELECT USING (
        (empresa_id = auth.uid()) OR -- Empreendedor vê seus trabalhadores
        (user_id = auth.uid()) OR    -- Trabalhador vê seu próprio perfil
        (auth.uid() IS NOT NULL AND deleted_at IS NULL)
    );

DROP POLICY IF EXISTS "Users can manage trabalhadores" ON public.trabalhadores;
CREATE POLICY "Users can manage trabalhadores" ON public.trabalhadores
    FOR ALL USING (
        (empresa_id = auth.uid()) OR -- Empreendedor gerencia seus trabalhadores
        (user_id = auth.uid())       -- Trabalhador gerencia seu próprio perfil
    );

-- Função para validar token de convite
CREATE OR REPLACE FUNCTION validate_invite_token(token_input TEXT)
RETURNS TABLE(
    convite_id UUID,
    empresa_nome TEXT,
    nome_trabalhador TEXT,
    email_trabalhador TEXT,
    funcao_nome TEXT,
    is_valid BOOLEAN,
    error_message TEXT
) AS $$
DECLARE
    convite_record RECORD;
    empresa_record RECORD;
    funcao_record RECORD;
BEGIN
    -- Buscar convite pelo token
    SELECT * INTO convite_record
    FROM public.convites c
    WHERE c.token = token_input;
    
    -- Verificar se convite existe
    IF NOT FOUND THEN
        RETURN QUERY SELECT 
            NULL::UUID, NULL::TEXT, NULL::TEXT, NULL::TEXT, NULL::TEXT, 
            FALSE, 'Convite não encontrado'::TEXT;
        RETURN;
    END IF;
    
    -- Verificar se convite está expirado
    IF convite_record.expires_at < NOW() THEN
        -- Marcar como expirado
        UPDATE public.convites 
        SET status = 'expirado', updated_at = NOW()
        WHERE id = convite_record.id;
        
        RETURN QUERY SELECT 
            convite_record.id, NULL::TEXT, NULL::TEXT, NULL::TEXT, NULL::TEXT,
            FALSE, 'Convite expirado'::TEXT;
        RETURN;
    END IF;
    
    -- Verificar se convite já foi aceito
    IF convite_record.status != 'pendente' THEN
        RETURN QUERY SELECT 
            convite_record.id, NULL::TEXT, NULL::TEXT, NULL::TEXT, NULL::TEXT,
            FALSE, 'Convite já foi processado'::TEXT;
        RETURN;
    END IF;
    
    -- Buscar dados da empresa
    SELECT nome, nome_empresa INTO empresa_record
    FROM public.usuarios
    WHERE id = convite_record.empresa_id;
    
    -- Buscar dados da função
    SELECT nome INTO funcao_record
    FROM public.funcoes
    WHERE id = convite_record.funcao_id;
    
    -- Retornar dados válidos
    RETURN QUERY SELECT 
        convite_record.id,
        COALESCE(empresa_record.nome_empresa, empresa_record.nome),
        convite_record.nome,
        convite_record.email,
        funcao_record.nome,
        TRUE,
        NULL::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comentários para documentação
COMMENT ON TABLE public.convites IS 'Tabela para gerenciar convites de trabalhadores';
COMMENT ON COLUMN public.convites.token IS 'Token JWT único para validação do convite';
COMMENT ON COLUMN public.convites.expires_at IS 'Data de expiração do convite (7 dias após criação)';
COMMENT ON FUNCTION validate_invite_token(TEXT) IS 'Função para validar token de convite e retornar dados necessários';
COMMENT ON FUNCTION generate_empresa_code() IS 'Gera código único para empresa (formato: ORG + 3 caracteres)';
COMMENT ON FUNCTION expire_old_invites() IS 'Marca convites expirados automaticamente';

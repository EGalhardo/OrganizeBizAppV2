-- Criar tabela de log de comandos de voz
CREATE TABLE IF NOT EXISTS voice_commands_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    command_text TEXT NOT NULL,
    intent VARCHAR(100),
    confidence DECIMAL(3,2),
    response_text TEXT,
    execution_status VARCHAR(20) DEFAULT 'pending',
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE voice_commands_log ENABLE ROW LEVEL SECURITY;

-- Criar política RLS para isolamento por usuário
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'voice_commands_log' 
        AND policyname = 'Users can only see their own voice commands'
    ) THEN
        CREATE POLICY "Users can only see their own voice commands"
        ON voice_commands_log
        FOR ALL
        USING (usuario_id = auth.uid());
    END IF;
END $$;

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_voice_commands_usuario_id 
ON voice_commands_log(usuario_id);

CREATE INDEX IF NOT EXISTS idx_voice_commands_created_at 
ON voice_commands_log(created_at);

CREATE INDEX IF NOT EXISTS idx_voice_commands_intent 
ON voice_commands_log(intent);

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_voice_commands_log_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Remover trigger existente se houver
DROP TRIGGER IF EXISTS update_voice_commands_log_updated_at ON voice_commands_log;

-- Criar trigger para atualizar updated_at
CREATE TRIGGER update_voice_commands_log_updated_at
    BEFORE UPDATE ON voice_commands_log
    FOR EACH ROW
    EXECUTE FUNCTION update_voice_commands_log_updated_at();

-- Trigger para definir usuario_id automaticamente
CREATE OR REPLACE FUNCTION set_voice_command_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.usuario_id IS NULL THEN
        NEW.usuario_id = auth.uid();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Remover trigger existente se houver
DROP TRIGGER IF EXISTS set_voice_command_usuario_id ON voice_commands_log;

-- Criar trigger para definir usuario_id
CREATE TRIGGER set_voice_command_usuario_id
    BEFORE INSERT ON voice_commands_log
    FOR EACH ROW
    EXECUTE FUNCTION set_voice_command_usuario_id();

-- Comentário na tabela
COMMENT ON TABLE voice_commands_log IS 'Log de comandos de voz para analytics e debugging';

-- Resultado final
SELECT 
    'VOICE COMMANDS TABLE CRIADA COM SUCESSO!' as status,
    'Tabela de log de comandos de voz configurada com RLS e triggers' as resultado;

-- Criar tabela de log de comandos de voz (se não existir)
CREATE TABLE IF NOT EXISTS voice_commands_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    command_text TEXT NOT NULL,
    intent TEXT,
    confidence DECIMAL(3,2),
    success BOOLEAN DEFAULT false,
    response_text TEXT,
    execution_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE
);

-- Habilitar RLS na tabela (se não estiver habilitado)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_tables 
        WHERE tablename = 'voice_commands_log' 
        AND rowsecurity = true
    ) THEN
        ALTER TABLE voice_commands_log ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Criar política RLS (se não existir)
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
        USING (auth.uid() = usuario_id)
        WITH CHECK (auth.uid() = usuario_id);
    END IF;
END $$;

-- Criar índices para performance (se não existirem)
CREATE INDEX IF NOT EXISTS idx_voice_commands_usuario_id ON voice_commands_log(usuario_id);
CREATE INDEX IF NOT EXISTS idx_voice_commands_created_at ON voice_commands_log(created_at);
CREATE INDEX IF NOT EXISTS idx_voice_commands_processed_at ON voice_commands_log(processed_at);

-- Adicionar comentário na tabela
COMMENT ON TABLE voice_commands_log IS 'Log de comandos de voz para analytics e debugging';

-- Resultado final
SELECT 
    'VOICE COMMANDS TABLE CRIADA COM SUCESSO!' as status,
    'Tabela de log de comandos de voz configurada com RLS e índices' as resultado;

-- Criar tabela de log de comandos de voz (versão minimalista)
-- Remove todas as referências a tabelas que podem não existir

-- Criar tabela se não existir
CREATE TABLE IF NOT EXISTS voice_commands_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    command_text TEXT NOT NULL,
    intent TEXT,
    confidence DECIMAL(3,2),
    success BOOLEAN DEFAULT false,
    response_text TEXT,
    execution_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE voice_commands_log ENABLE ROW LEVEL SECURITY;

-- Política RLS: usuários só veem seus próprios comandos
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
        USING (auth.uid() = user_id);
    END IF;
END $$;

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_voice_commands_user_id ON voice_commands_log(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_commands_created_at ON voice_commands_log(created_at);

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para atualizar updated_at automaticamente
DROP TRIGGER IF EXISTS update_voice_commands_log_updated_at ON voice_commands_log;
CREATE TRIGGER update_voice_commands_log_updated_at
    BEFORE UPDATE ON voice_commands_log
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comentário na tabela
COMMENT ON TABLE voice_commands_log IS 'Log de comandos de voz para analytics e debugging';

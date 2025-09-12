-- Criar tabela de log de comandos de voz
CREATE TABLE IF NOT EXISTS public.voice_commands_log (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    command_text TEXT NOT NULL,
    intent TEXT,
    confidence DECIMAL(3,2),
    response TEXT,
    execution_status TEXT CHECK (execution_status IN ('success', 'error', 'partial')) DEFAULT 'success',
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on voice commands table
ALTER TABLE public.voice_commands_log ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for voice commands - users can only see their own commands
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'voice_commands_log' 
        AND policyname = 'Users can only see their own voice commands'
    ) THEN
        CREATE POLICY "Users can only see their own voice commands"
        ON public.voice_commands_log
        FOR ALL
        USING (usuario_id = auth.uid());
    END IF;
END $$;

-- Create index for better performance on voice commands queries
CREATE INDEX IF NOT EXISTS idx_voice_commands_usuario_id ON public.voice_commands_log(usuario_id);
CREATE INDEX IF NOT EXISTS idx_voice_commands_created_at ON public.voice_commands_log(created_at);

-- Removed problematic trigger with IF NOT EXISTS syntax
-- PostgreSQL doesn't support IF NOT EXISTS for triggers, so we'll drop and recreate
DROP TRIGGER IF EXISTS update_voice_commands_log_updated_at ON public.voice_commands_log;

-- Add trigger to automatically set usuario_id from auth.uid() on insert
CREATE OR REPLACE FUNCTION set_voice_command_usuario_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.usuario_id = auth.uid();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically set usuario_id
DROP TRIGGER IF EXISTS set_voice_command_usuario_id_trigger ON public.voice_commands_log;
CREATE TRIGGER set_voice_command_usuario_id_trigger
    BEFORE INSERT ON public.voice_commands_log
    FOR EACH ROW EXECUTE FUNCTION set_voice_command_usuario_id();

-- Add comment to table
COMMENT ON TABLE public.voice_commands_log IS 'Log de comandos de voz para analytics e debugging';

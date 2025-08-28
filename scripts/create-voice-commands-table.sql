-- Create voice commands log table for analytics and debugging
CREATE TABLE IF NOT EXISTS voice_commands_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    transcript TEXT NOT NULL,
    confidence DECIMAL(3,2),
    intent TEXT,
    target TEXT,
    parameters JSONB,
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE voice_commands_log ENABLE ROW LEVEL SECURITY;

-- Create policy for users to only see their own commands
CREATE POLICY "Users can only see their own voice commands" ON voice_commands_log
    FOR ALL USING (auth.uid() = user_id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_voice_commands_user_id ON voice_commands_log(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_commands_processed_at ON voice_commands_log(processed_at);

-- Add comment
COMMENT ON TABLE voice_commands_log IS 'Log de comandos de voz para analytics e debugging';

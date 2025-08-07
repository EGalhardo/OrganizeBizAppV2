CREATE TABLE IF NOT EXISTS configuracoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- Configurações por usuário
    tema TEXT DEFAULT 'light', -- Ex: 'light', 'dark'
    notificacoes_email BOOLEAN DEFAULT TRUE,
    notificacoes_app BOOLEAN DEFAULT TRUE,
    idioma TEXT DEFAULT 'pt', -- Ex: 'pt', 'en'
    moeda_padrao TEXT DEFAULT 'AOA',
    fuso_horario TEXT DEFAULT 'Africa/Luanda',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE configuracoes ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read their own configurations
CREATE POLICY "Users can view their own configurations."
  ON configuracoes FOR SELECT
  USING (auth.uid() = user_id);

-- Policy to allow users to insert their own configurations
CREATE POLICY "Users can create their own configurations."
  ON configuracoes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy to allow users to update their own configurations
CREATE POLICY "Users can update their own configurations."
  ON configuracoes FOR UPDATE
  USING (auth.uid() = user_id);

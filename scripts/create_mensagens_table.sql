CREATE TABLE IF NOT EXISTS mensagens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    remetente_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    destinatario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    assunto TEXT,
    conteudo TEXT NOT NULL,
    data_envio TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    lida BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE mensagens ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read messages where they are sender or receiver
CREATE POLICY "Users can view their own messages."
  ON mensagens FOR SELECT
  USING (auth.uid() = remetente_id OR auth.uid() = destinatario_id);

-- Policy to allow users to send messages
CREATE POLICY "Users can send messages."
  ON mensagens FOR INSERT
  WITH CHECK (auth.uid() = remetente_id);

-- Policy to allow users to mark their received messages as read
CREATE POLICY "Users can update their received messages (e.g., mark as read)."
  ON mensagens FOR UPDATE
  USING (auth.uid() = destinatario_id);

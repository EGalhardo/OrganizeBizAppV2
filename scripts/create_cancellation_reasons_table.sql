-- Tabela para armazenar os motivos de cancelamento predefinidos
CREATE TABLE IF NOT EXISTS cancellation_reasons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reason_text TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilita Row Level Security (RLS)
ALTER TABLE cancellation_reasons ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS (motivos de cancelamento são públicos para visualização)
DROP POLICY IF EXISTS "Everyone can view cancellation reasons." ON cancellation_reasons;
CREATE POLICY "Everyone can view cancellation reasons." ON cancellation_reasons
FOR SELECT USING (TRUE);

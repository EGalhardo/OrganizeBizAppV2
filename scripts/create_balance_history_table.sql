-- Tabela para registrar o histórico de alterações de saldo
CREATE TABLE IF NOT EXISTS balance_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    user_name TEXT NOT NULL, -- Nome do usuário que fez a alteração
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    old_balance NUMERIC(18, 2) NOT NULL,
    new_balance NUMERIC(18, 2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilita Row Level Security (RLS)
ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "Users can view their own balance history." ON balance_history;
CREATE POLICY "Users can view their own balance history." ON balance_history
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own balance history." ON balance_history;
CREATE POLICY "Users can insert their own balance history." ON balance_history
FOR INSERT WITH CHECK (auth.uid() = user_id);

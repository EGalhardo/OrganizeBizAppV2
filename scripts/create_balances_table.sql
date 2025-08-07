-- Tabela para armazenar o saldo atual e inicial de cada usuário
CREATE TABLE IF NOT EXISTS balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    current_balance NUMERIC(18, 2) DEFAULT 0.00 NOT NULL,
    initial_balance NUMERIC(18, 2) DEFAULT 0.00 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adiciona um trigger para atualizar 'updated_at' automaticamente
DROP TRIGGER IF EXISTS update_balances_updated_at ON balances;
CREATE TRIGGER update_balances_updated_at
BEFORE UPDATE ON balances
FOR EACH ROW EXECUTE FUNCTION moddatetime('updated_at');

-- Habilita Row Level Security (RLS)
ALTER TABLE balances ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "Users can view their own balance." ON balances;
CREATE POLICY "Users can view their own balance." ON balances
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own balance." ON balances;
CREATE POLICY "Users can update their own balance." ON balances
FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own balance." ON balances;
CREATE POLICY "Users can create their own balance." ON balances
FOR INSERT WITH CHECK (auth.uid() = user_id);

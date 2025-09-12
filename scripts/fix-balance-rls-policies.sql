-- Corrigir políticas RLS para tabelas balance e balance_history

-- Habilitar RLS nas tabelas
ALTER TABLE balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;

-- Remover políticas existentes se houver
DROP POLICY IF EXISTS "Users can view own balance" ON balance;
DROP POLICY IF EXISTS "Users can insert own balance" ON balance;
DROP POLICY IF EXISTS "Users can update own balance" ON balance;
DROP POLICY IF EXISTS "Users can view own balance history" ON balance_history;
DROP POLICY IF EXISTS "Users can insert own balance history" ON balance_history;

-- Criar políticas para tabela balance
CREATE POLICY "Users can view own balance" ON balance
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own balance" ON balance
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own balance" ON balance
    FOR UPDATE USING (auth.uid() = user_id);

-- Criar políticas para tabela balance_history
CREATE POLICY "Users can view own balance history" ON balance_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own balance history" ON balance_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Verificar se a coluna user_id existe e tem o tipo correto
DO $$
BEGIN
    -- Adicionar coluna user_id se não existir na tabela balance
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'balance' AND column_name = 'user_id') THEN
        ALTER TABLE balance ADD COLUMN user_id UUID REFERENCES auth.users(id);
    END IF;
    
    -- Adicionar coluna user_id se não existir na tabela balance_history
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'balance_history' AND column_name = 'user_id') THEN
        ALTER TABLE balance_history ADD COLUMN user_id UUID REFERENCES auth.users(id);
    END IF;
END $$;

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_balance_user_id ON balance(user_id);
CREATE INDEX IF NOT EXISTS idx_balance_history_user_id ON balance_history(user_id);

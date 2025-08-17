-- Corrigir políticas RLS para tabela balance usando auth.users
-- Remove políticas antigas se existirem
DROP POLICY IF EXISTS "Users can view own balance" ON balance;
DROP POLICY IF EXISTS "Users can insert own balance" ON balance;
DROP POLICY IF EXISTS "Users can update own balance" ON balance;
DROP POLICY IF EXISTS "Users can view own balance history" ON balance_history;
DROP POLICY IF EXISTS "Users can insert own balance history" ON balance_history;

-- Habilitar RLS nas tabelas
ALTER TABLE balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;

-- Criar políticas RLS corretas usando auth.uid()
CREATE POLICY "Users can view own balance" ON balance
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert own balance" ON balance
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own balance" ON balance
    FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view own balance history" ON balance_history
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert own balance history" ON balance_history
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- Garantir que as tabelas tenham as colunas corretas
DO $$ 
BEGIN
    -- Adicionar coluna user_id se não existir
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='balance' AND column_name='user_id') THEN
        ALTER TABLE balance ADD COLUMN user_id UUID REFERENCES auth.users(id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='balance_history' AND column_name='user_id') THEN
        ALTER TABLE balance_history ADD COLUMN user_id UUID REFERENCES auth.users(id);
    END IF;
END $$;

-- Fix missing columns in transaction tables

-- 1. Add missing cliente_nome column to cliente_transactions
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cliente_transactions' 
        AND column_name = 'cliente_nome'
    ) THEN
        ALTER TABLE cliente_transactions ADD COLUMN cliente_nome TEXT;
    END IF;
END $$;

-- 2. Add missing fornecedor_nome column to fornecedor_transactions  
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'fornecedor_transactions' 
        AND column_name = 'fornecedor_nome'
    ) THEN
        ALTER TABLE fornecedor_transactions ADD COLUMN fornecedor_nome TEXT;
    END IF;
END $$;

-- 3. Add missing user_id column to transferencias table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'transferencias' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE transferencias ADD COLUMN user_id UUID REFERENCES auth.users(id);
        
        -- Update existing records to use usuario_id value
        UPDATE transferencias SET user_id = usuario_id WHERE user_id IS NULL;
        
        -- Make user_id NOT NULL after updating existing records
        ALTER TABLE transferencias ALTER COLUMN user_id SET NOT NULL;
    END IF;
END $$;

-- 4. Update RLS policies for transferencias to use user_id instead of usuario_id
DROP POLICY IF EXISTS "Users can view own transferencias" ON transferencias;
DROP POLICY IF EXISTS "Users can insert own transferencias" ON transferencias;
DROP POLICY IF EXISTS "Users can update own transferencias" ON transferencias;
DROP POLICY IF EXISTS "Users can delete own transferencias" ON transferencias;

-- Create new policies using user_id
CREATE POLICY "Users can view own transferencias" ON transferencias
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transferencias" ON transferencias
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transferencias" ON transferencias
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transferencias" ON transferencias
    FOR DELETE USING (auth.uid() = user_id);

-- 5. Update validation function to use user_id
CREATE OR REPLACE FUNCTION validate_transfer_balance()
RETURNS TRIGGER AS $$
DECLARE
    current_balance DECIMAL(10,2);
    caixa_balance DECIMAL(10,2);
BEGIN
    -- Validar saldo apenas para transferências de saída (débito)
    IF NEW.tipo IN ('Conta Banco-Caixa', 'Conta Empresa-Salários', 'Aplicação Financeira', 'Empréstimo-Trabalhador') THEN
        -- Calcular saldo atual do caixa usando user_id
        SELECT COALESCE(SUM(
            CASE 
                WHEN tipo = 'Receita' THEN valor_total
                WHEN tipo = 'Despesa' THEN -valor_total
                ELSE 0
            END
        ), 0) INTO caixa_balance
        FROM caixa_transactions
        WHERE user_id = NEW.user_id;
        
        -- Verificar se há saldo suficiente
        IF caixa_balance < NEW.valor_total THEN
            RAISE EXCEPTION 'Saldo insuficiente para realizar a transferência. Saldo atual: %', caixa_balance;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

RAISE NOTICE 'Transaction tables schema fixes completed successfully';

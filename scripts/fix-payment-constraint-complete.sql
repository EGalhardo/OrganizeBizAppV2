-- Complete fix for payment method constraint violation
-- This script removes existing constraint, cleans data, and applies new constraint

DO $$
BEGIN
    -- Step 1: Drop existing constraint if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'pagamentos_metodo_pagamento_check' 
        AND table_name = 'pagamentos'
    ) THEN
        ALTER TABLE pagamentos DROP CONSTRAINT pagamentos_metodo_pagamento_check;
        RAISE NOTICE 'Dropped existing payment method constraint';
    END IF;
    
    -- Step 2: Clean and standardize all payment method values
    UPDATE pagamentos 
    SET metodo_pagamento = TRIM(LOWER(metodo_pagamento));
    
    -- Step 3: Map all values to standardized ones
    UPDATE pagamentos 
    SET metodo_pagamento = CASE 
        WHEN metodo_pagamento IN ('dinheiro', 'cash', 'money') THEN 'dinheiro'
        WHEN metodo_pagamento IN ('cartao_credito', 'cartão_crédito', 'credit_card', 'credito') THEN 'cartao_credito'
        WHEN metodo_pagamento IN ('cartao_debito', 'cartão_débito', 'debit_card', 'debito') THEN 'cartao_debito'
        WHEN metodo_pagamento IN ('pix') THEN 'pix'
        WHEN metodo_pagamento IN ('transferencia', 'transferência', 'transfer', 'ted', 'doc') THEN 'transferencia'
        WHEN metodo_pagamento IN ('boleto', 'boleto_bancario') THEN 'boleto'
        ELSE 'dinheiro' -- Default fallback
    END;
    
    -- Step 4: Add the new constraint
    ALTER TABLE pagamentos 
    ADD CONSTRAINT pagamentos_metodo_pagamento_check 
    CHECK (metodo_pagamento IN ('dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'transferencia', 'boleto'));
    
    RAISE NOTICE 'Payment method constraint applied successfully';
    
    -- Step 5: Add missing entidade_devedora column to cliente_transactions if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cliente_transactions' 
        AND column_name = 'entidade_devedora'
    ) THEN
        ALTER TABLE cliente_transactions ADD COLUMN entidade_devedora TEXT;
        RAISE NOTICE 'Added entidade_devedora column to cliente_transactions';
    END IF;
    
    -- Step 6: Ensure user_id column exists in all transaction tables
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'transferencias' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE transferencias ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        RAISE NOTICE 'Added user_id column to transferencias';
    END IF;
    
    -- Step 7: Update RLS policies for all transaction tables
    -- Drop and recreate policies to ensure they work with new schema
    DROP POLICY IF EXISTS "Users can view own transactions" ON cliente_transactions;
    DROP POLICY IF EXISTS "Users can insert own transactions" ON cliente_transactions;
    DROP POLICY IF EXISTS "Users can update own transactions" ON cliente_transactions;
    DROP POLICY IF EXISTS "Users can delete own transactions" ON cliente_transactions;
    
    CREATE POLICY "Users can view own transactions" ON cliente_transactions
        FOR SELECT USING (user_id = auth.uid());
    CREATE POLICY "Users can insert own transactions" ON cliente_transactions
        FOR INSERT WITH CHECK (user_id = auth.uid());
    CREATE POLICY "Users can update own transactions" ON cliente_transactions
        FOR UPDATE USING (user_id = auth.uid());
    CREATE POLICY "Users can delete own transactions" ON cliente_transactions
        FOR DELETE USING (user_id = auth.uid());
    
    RAISE NOTICE 'Updated RLS policies for cliente_transactions';
    
END $$;

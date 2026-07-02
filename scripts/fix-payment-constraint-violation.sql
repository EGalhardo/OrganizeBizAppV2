-- Fix payment method constraint violation by updating existing data first
-- This script updates existing payment records to match the new constraint values

DO $$
BEGIN
    -- First, let's see what payment methods currently exist
    RAISE NOTICE 'Checking existing payment methods...';
    
    -- Update existing payment methods to match new constraint values
    -- Map old values to new standardized values
    UPDATE pagamentos 
    SET metodo_pagamento = CASE 
        WHEN metodo_pagamento ILIKE '%dinheiro%' OR metodo_pagamento = 'cash' THEN 'dinheiro'
        WHEN metodo_pagamento ILIKE '%cartao%credito%' OR metodo_pagamento = 'credit_card' THEN 'cartao_credito'
        WHEN metodo_pagamento ILIKE '%cartao%debito%' OR metodo_pagamento = 'debit_card' THEN 'cartao_debito'
        WHEN metodo_pagamento ILIKE '%pix%' THEN 'pix'
        WHEN metodo_pagamento ILIKE '%transferencia%' OR metodo_pagamento = 'transfer' THEN 'transferencia'
        WHEN metodo_pagamento ILIKE '%boleto%' THEN 'boleto'
        ELSE 'dinheiro' -- Default fallback for unknown values
    END
    WHERE metodo_pagamento NOT IN ('dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'transferencia', 'boleto');
    
    RAISE NOTICE 'Updated payment methods to standardized values';
END $$;

-- Now drop the existing constraint if it exists
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'pagamentos_metodo_pagamento_check' 
        AND table_name = 'pagamentos'
    ) THEN
        ALTER TABLE pagamentos DROP CONSTRAINT pagamentos_metodo_pagamento_check;
        RAISE NOTICE 'Dropped existing payment method constraint';
    END IF;
END $$;

-- Add the new constraint with correct values
DO $$
BEGIN
    ALTER TABLE pagamentos 
    ADD CONSTRAINT pagamentos_metodo_pagamento_check 
    CHECK (metodo_pagamento IN ('dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'transferencia', 'boleto'));
    
    RAISE NOTICE 'Added new payment method constraint successfully';
END $$;

-- Add missing columns if they don't exist
DO $$
BEGIN
    -- Add entidade_devedora column to cliente_transactions if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cliente_transactions' 
        AND column_name = 'entidade_devedora'
    ) THEN
        ALTER TABLE cliente_transactions ADD COLUMN entidade_devedora TEXT;
        RAISE NOTICE 'Added entidade_devedora column to cliente_transactions';
    END IF;
    
    -- Ensure user_id column exists in all transaction tables
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'transferencias' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE transferencias ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        RAISE NOTICE 'Added user_id column to transferencias';
    END IF;
END $$;

-- Update RLS policies to ensure proper access control
DO $$
BEGIN
    -- Drop and recreate RLS policies for pagamentos table
    DROP POLICY IF EXISTS "Users can view own payments" ON pagamentos;
    DROP POLICY IF EXISTS "Users can insert own payments" ON pagamentos;
    DROP POLICY IF EXISTS "Users can update own payments" ON pagamentos;
    DROP POLICY IF EXISTS "Users can delete own payments" ON pagamentos;
    
    CREATE POLICY "Users can view own payments" ON pagamentos
        FOR SELECT USING (user_id = auth.uid());
    
    CREATE POLICY "Users can insert own payments" ON pagamentos
        FOR INSERT WITH CHECK (user_id = auth.uid());
    
    CREATE POLICY "Users can update own payments" ON pagamentos
        FOR UPDATE USING (user_id = auth.uid());
    
    CREATE POLICY "Users can delete own payments" ON pagamentos
        FOR DELETE USING (user_id = auth.uid());
    
    RAISE NOTICE 'Updated RLS policies for pagamentos table';
END $$;

DO $$
BEGIN
    RAISE NOTICE 'Payment constraint violation fix completed successfully';
END $$;

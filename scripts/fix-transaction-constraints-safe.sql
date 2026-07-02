-- Fix Transaction Tables Schema and Constraints (Safe Version)
-- This script safely adds missing columns and constraints while checking for existence

-- Add missing columns to cliente_transactions table
DO $$
BEGIN
    -- Add entidade_devedora column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cliente_transactions' 
        AND column_name = 'entidade_devedora'
    ) THEN
        ALTER TABLE cliente_transactions ADD COLUMN entidade_devedora TEXT;
        RAISE NOTICE 'Added entidade_devedora column to cliente_transactions';
    ELSE
        RAISE NOTICE 'Column entidade_devedora already exists in cliente_transactions';
    END IF;

    -- Add user_id column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cliente_transactions' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE cliente_transactions ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        RAISE NOTICE 'Added user_id column to cliente_transactions';
    ELSE
        RAISE NOTICE 'Column user_id already exists in cliente_transactions';
    END IF;
END $$;

-- Add missing columns to fornecedor_transactions table
DO $$
BEGIN
    -- Add fornecedor_nome column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'fornecedor_transactions' 
        AND column_name = 'fornecedor_nome'
    ) THEN
        ALTER TABLE fornecedor_transactions ADD COLUMN fornecedor_nome TEXT;
        RAISE NOTICE 'Added fornecedor_nome column to fornecedor_transactions';
    ELSE
        RAISE NOTICE 'Column fornecedor_nome already exists in fornecedor_transactions';
    END IF;

    -- Add user_id column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'fornecedor_transactions' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE fornecedor_transactions ADD COLUMN user_id UUID;
        RAISE NOTICE 'Added user_id column to fornecedor_transactions';
    ELSE
        RAISE NOTICE 'Column user_id already exists in fornecedor_transactions';
    END IF;
END $$;

-- Add foreign key constraint to fornecedor_transactions if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fornecedor_transactions_user_id_fkey'
        AND table_name = 'fornecedor_transactions'
    ) THEN
        ALTER TABLE fornecedor_transactions 
        ADD CONSTRAINT fornecedor_transactions_user_id_fkey 
        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
        RAISE NOTICE 'Added foreign key constraint to fornecedor_transactions.user_id';
    ELSE
        RAISE NOTICE 'Foreign key constraint already exists for fornecedor_transactions.user_id';
    END IF;
END $$;

-- Add missing user_id column to transferencias table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'transferencias' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE transferencias ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        RAISE NOTICE 'Added user_id column to transferencias';
    ELSE
        RAISE NOTICE 'Column user_id already exists in transferencias';
    END IF;
END $$;

-- Update payment method constraint for pagamentos table
DO $$
BEGIN
    -- Drop existing constraint if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'pagamentos_metodo_pagamento_check'
        AND table_name = 'pagamentos'
    ) THEN
        ALTER TABLE pagamentos DROP CONSTRAINT pagamentos_metodo_pagamento_check;
        RAISE NOTICE 'Dropped existing payment method constraint';
    END IF;

    -- Add updated constraint with correct values
    ALTER TABLE pagamentos 
    ADD CONSTRAINT pagamentos_metodo_pagamento_check 
    CHECK (metodo_pagamento IN ('dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'transferencia', 'boleto'));
    
    RAISE NOTICE 'Added updated payment method constraint';
END $$;

-- Update RLS policies for all tables
DO $$
BEGIN
    -- Drop and recreate RLS policies for cliente_transactions
    DROP POLICY IF EXISTS "Users can manage their cliente transactions" ON cliente_transactions;
    CREATE POLICY "Users can manage their cliente transactions" ON cliente_transactions
        FOR ALL USING (user_id = auth.uid());

    -- Drop and recreate RLS policies for fornecedor_transactions  
    DROP POLICY IF EXISTS "Users can manage their fornecedor transactions" ON fornecedor_transactions;
    CREATE POLICY "Users can manage their fornecedor transactions" ON fornecedor_transactions
        FOR ALL USING (user_id = auth.uid());

    -- Drop and recreate RLS policies for transferencias
    DROP POLICY IF EXISTS "Users can manage their transfers" ON transferencias;
    CREATE POLICY "Users can manage their transfers" ON transferencias
        FOR ALL USING (user_id = auth.uid());

    RAISE NOTICE 'Updated RLS policies for all transaction tables';
END $$;

-- Final success message
DO $$
BEGIN
    RAISE NOTICE 'Transaction tables schema and constraints fixed successfully!';
END $$;

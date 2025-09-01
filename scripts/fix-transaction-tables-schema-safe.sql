-- Fix missing columns in transaction tables
-- This script safely adds missing columns and only creates RLS policies for existing columns

-- Add cliente_nome column to cliente_transactions table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cliente_transactions' 
        AND column_name = 'cliente_nome'
    ) THEN
        ALTER TABLE cliente_transactions ADD COLUMN cliente_nome TEXT;
        RAISE NOTICE 'Added cliente_nome column to cliente_transactions table';
    ELSE
        RAISE NOTICE 'cliente_nome column already exists in cliente_transactions table';
    END IF;
END $$;

-- Add user_id column to cliente_transactions if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cliente_transactions' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE cliente_transactions ADD COLUMN user_id UUID REFERENCES auth.users(id);
        RAISE NOTICE 'Added user_id column to cliente_transactions table';
    ELSE
        RAISE NOTICE 'user_id column already exists in cliente_transactions table';
    END IF;
END $$;

-- Add fornecedor_nome column to fornecedor_transactions table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'fornecedor_transactions' 
        AND column_name = 'fornecedor_nome'
    ) THEN
        ALTER TABLE fornecedor_transactions ADD COLUMN fornecedor_nome TEXT;
        RAISE NOTICE 'Added fornecedor_nome column to fornecedor_transactions table';
    ELSE
        RAISE NOTICE 'fornecedor_nome column already exists in fornecedor_transactions table';
    END IF;
END $$;

-- Add user_id column to fornecedor_transactions if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'fornecedor_transactions' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE fornecedor_transactions ADD COLUMN user_id UUID REFERENCES auth.users(id);
        RAISE NOTICE 'Added user_id column to fornecedor_transactions table';
    ELSE
        RAISE NOTICE 'user_id column already exists in fornecedor_transactions table';
    END IF;
END $$;

-- Add user_id column to transferencias table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'transferencias' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE transferencias ADD COLUMN user_id UUID REFERENCES auth.users(id);
        RAISE NOTICE 'Added user_id column to transferencias table';
    ELSE
        RAISE NOTICE 'user_id column already exists in transferencias table';
    END IF;
END $$;

-- Safely update RLS policies only if user_id column exists
DO $$
BEGIN
    -- Update RLS policies for cliente_transactions
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cliente_transactions' 
        AND column_name = 'user_id'
    ) THEN
        DROP POLICY IF EXISTS "Users can view own cliente transactions" ON cliente_transactions;
        CREATE POLICY "Users can view own cliente transactions" ON cliente_transactions
            FOR SELECT USING (user_id = auth.uid());

        DROP POLICY IF EXISTS "Users can insert own cliente transactions" ON cliente_transactions;
        CREATE POLICY "Users can insert own cliente transactions" ON cliente_transactions
            FOR INSERT WITH CHECK (user_id = auth.uid());
        
        RAISE NOTICE 'Updated RLS policies for cliente_transactions';
    END IF;

    -- Update RLS policies for fornecedor_transactions
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'fornecedor_transactions' 
        AND column_name = 'user_id'
    ) THEN
        DROP POLICY IF EXISTS "Users can view own fornecedor transactions" ON fornecedor_transactions;
        CREATE POLICY "Users can view own fornecedor transactions" ON fornecedor_transactions
            FOR SELECT USING (user_id = auth.uid());

        DROP POLICY IF EXISTS "Users can insert own fornecedor transactions" ON fornecedor_transactions;
        CREATE POLICY "Users can insert own fornecedor transactions" ON fornecedor_transactions
            FOR INSERT WITH CHECK (user_id = auth.uid());
        
        RAISE NOTICE 'Updated RLS policies for fornecedor_transactions';
    END IF;

    -- Update RLS policies for transferencias
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'transferencias' 
        AND column_name = 'user_id'
    ) THEN
        DROP POLICY IF EXISTS "Users can view own transferencias" ON transferencias;
        CREATE POLICY "Users can view own transferencias" ON transferencias
            FOR SELECT USING (user_id = auth.uid());

        DROP POLICY IF EXISTS "Users can insert own transferencias" ON transferencias;
        CREATE POLICY "Users can insert own transferencias" ON transferencias
            FOR INSERT WITH CHECK (user_id = auth.uid());
        
        RAISE NOTICE 'Updated RLS policies for transferencias';
    END IF;

    RAISE NOTICE 'Transaction tables schema fixes completed successfully';
END $$;

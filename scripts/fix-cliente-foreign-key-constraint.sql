-- Fix foreign key constraint for cliente_transactions table
-- This script drops the incorrect foreign key constraint and recreates it to properly reference auth.users

DO $$
BEGIN
    -- Drop the existing foreign key constraint if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'cliente_transactions_usuario_id_fkey' 
        AND table_name = 'cliente_transactions'
    ) THEN
        ALTER TABLE cliente_transactions DROP CONSTRAINT cliente_transactions_usuario_id_fkey;
        RAISE NOTICE 'Dropped existing foreign key constraint cliente_transactions_usuario_id_fkey';
    END IF;
    
    -- Add the correct foreign key constraint referencing auth.users
    ALTER TABLE cliente_transactions 
    ADD CONSTRAINT cliente_transactions_usuario_id_fkey 
    FOREIGN KEY (usuario_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    
    RAISE NOTICE 'Created new foreign key constraint referencing auth.users(id)';
END $$;

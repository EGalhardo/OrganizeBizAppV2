-- Fix foreign key constraint for fornecedor_transactions table
-- The constraint is likely referencing the wrong table instead of auth.users

DO $$
BEGIN
    -- Drop the existing incorrect foreign key constraint if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fornecedor_transactions_usuario_id_fkey' 
        AND table_name = 'fornecedor_transactions'
    ) THEN
        ALTER TABLE fornecedor_transactions 
        DROP CONSTRAINT fornecedor_transactions_usuario_id_fkey;
        
        RAISE NOTICE 'Dropped existing fornecedor_transactions_usuario_id_fkey constraint';
    END IF;
    
    -- Add the correct foreign key constraint referencing auth.users
    ALTER TABLE fornecedor_transactions 
    ADD CONSTRAINT fornecedor_transactions_usuario_id_fkey 
    FOREIGN KEY (usuario_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    
    RAISE NOTICE 'Added correct foreign key constraint for fornecedor_transactions.usuario_id -> auth.users(id)';
    
END $$;

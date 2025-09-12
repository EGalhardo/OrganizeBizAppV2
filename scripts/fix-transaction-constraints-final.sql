-- Fix all transaction dialog database issues
-- 1. Add missing entidade_devedora column to cliente_transactions
-- 2. Fix foreign key constraints for usuario_id fields
-- 3. Update check constraints for metodo_pagamento
-- 4. Ensure all tables have proper user_id handling

-- Add missing entidade_devedora column to cliente_transactions
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'cliente_transactions' 
        AND column_name = 'entidade_devedora'
    ) THEN
        ALTER TABLE cliente_transactions ADD COLUMN entidade_devedora TEXT;
        RAISE NOTICE 'Added entidade_devedora column to cliente_transactions';
    END IF;
END $$;

-- Fix usuario_id column in fornecedor_transactions (should reference auth.users)
DO $$
BEGIN
    -- Drop existing foreign key constraint if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fornecedor_transactions_usuario_id_fkey'
        AND table_name = 'fornecedor_transactions'
    ) THEN
        ALTER TABLE fornecedor_transactions DROP CONSTRAINT fornecedor_transactions_usuario_id_fkey;
    END IF;
    
    -- Add correct foreign key constraint
    ALTER TABLE fornecedor_transactions 
    ADD CONSTRAINT fornecedor_transactions_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    
    RAISE NOTICE 'Fixed foreign key constraint for fornecedor_transactions';
END $$;

-- Ensure transferencias table has user_id with proper constraint
DO $$
BEGIN
    -- Make sure user_id column exists and has proper constraint
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'transferencias' 
        AND column_name = 'user_id'
    ) THEN
        -- Drop existing constraint if it exists
        IF EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'transferencias_user_id_fkey'
            AND table_name = 'transferencias'
        ) THEN
            ALTER TABLE transferencias DROP CONSTRAINT transferencias_user_id_fkey;
        END IF;
        
        -- Add proper foreign key constraint
        ALTER TABLE transferencias 
        ADD CONSTRAINT transferencias_user_id_fkey 
        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
        
        RAISE NOTICE 'Fixed user_id constraint for transferencias';
    END IF;
END $$;

-- Fix metodo_pagamento check constraint in pagamentos table
DO $$
BEGIN
    -- Drop existing check constraint if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'pagamentos_metodo_pagamento_check'
        AND table_name = 'pagamentos'
    ) THEN
        ALTER TABLE pagamentos DROP CONSTRAINT pagamentos_metodo_pagamento_check;
    END IF;
    
    -- Add updated check constraint with correct values
    ALTER TABLE pagamentos 
    ADD CONSTRAINT pagamentos_metodo_pagamento_check 
    CHECK (metodo_pagamento IN ('dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'transferencia', 'boleto'));
    
    RAISE NOTICE 'Updated metodo_pagamento check constraint for pagamentos';
END $$;

-- Update RLS policies to handle user_id properly
DO $$
BEGIN
    -- Update cliente_transactions RLS policy
    DROP POLICY IF EXISTS "Users can manage their cliente transactions" ON cliente_transactions;
    CREATE POLICY "Users can manage their cliente transactions" ON cliente_transactions
        FOR ALL USING (user_id = auth.uid());
    
    -- Update fornecedor_transactions RLS policy  
    DROP POLICY IF EXISTS "Users can manage their fornecedor transactions" ON fornecedor_transactions;
    CREATE POLICY "Users can manage their fornecedor transactions" ON fornecedor_transactions
        FOR ALL USING (user_id = auth.uid());
    
    -- Update transferencias RLS policy
    DROP POLICY IF EXISTS "Users can manage their transferencias" ON transferencias;
    CREATE POLICY "Users can manage their transferencias" ON transferencias
        FOR ALL USING (user_id = auth.uid());
    
    -- Update pagamentos RLS policy
    DROP POLICY IF EXISTS "Users can manage their pagamentos" ON pagamentos;
    CREATE POLICY "Users can manage their pagamentos" ON pagamentos
        FOR ALL USING (user_id = auth.uid());
    
    RAISE NOTICE 'Updated RLS policies for all transaction tables';
END $$;

DO $$
BEGIN
    RAISE NOTICE 'All transaction constraint fixes completed successfully';
END $$;

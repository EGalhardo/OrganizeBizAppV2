-- Fix transferencias table schema by adding missing usuario_id column
DO $$
BEGIN
    -- Check if usuario_id column exists, if not add it
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'transferencias' 
        AND column_name = 'usuario_id'
    ) THEN
        ALTER TABLE transferencias 
        ADD COLUMN usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL DEFAULT auth.uid();
        
        RAISE NOTICE 'Added usuario_id column to transferencias table';
    ELSE
        RAISE NOTICE 'usuario_id column already exists in transferencias table';
    END IF;
    
    -- Ensure RLS is enabled
    ALTER TABLE transferencias ENABLE ROW LEVEL SECURITY;
    
    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Users can view their own transferencias" ON transferencias;
    DROP POLICY IF EXISTS "Users can insert their own transferencias" ON transferencias;
    DROP POLICY IF EXISTS "Users can update their own transferencias" ON transferencias;
    DROP POLICY IF EXISTS "Users can delete their own transferencias" ON transferencias;
    
    -- Create RLS policies
    CREATE POLICY "Users can view their own transferencias" ON transferencias
        FOR SELECT USING (usuario_id = auth.uid());
    
    CREATE POLICY "Users can insert their own transferencias" ON transferencias
        FOR INSERT WITH CHECK (usuario_id = auth.uid());
    
    CREATE POLICY "Users can update their own transferencias" ON transferencias
        FOR UPDATE USING (usuario_id = auth.uid());
    
    CREATE POLICY "Users can delete their own transferencias" ON transferencias
        FOR DELETE USING (usuario_id = auth.uid());
    
    RAISE NOTICE 'Transferencias table schema and RLS policies updated successfully';
END $$;

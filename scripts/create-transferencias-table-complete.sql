-- Create transferencias table with all required columns
DO $$
BEGIN
    -- Create the table if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'transferencias') THEN
        CREATE TABLE transferencias (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
            conta_origem TEXT NOT NULL,
            conta_destino TEXT NOT NULL,
            valor_total DECIMAL(10,2) NOT NULL,
            descricao TEXT,
            data_transferencia DATE NOT NULL DEFAULT CURRENT_DATE,
            status TEXT DEFAULT 'concluida' CHECK (status IN ('pendente', 'concluida', 'cancelada')),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        RAISE NOTICE 'Transferencias table created successfully';
    ELSE
        RAISE NOTICE 'Transferencias table already exists';
    END IF;
    
    -- Add usuario_id column if it doesn't exist
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'transferencias' AND column_name = 'usuario_id'
    ) THEN
        ALTER TABLE transferencias ADD COLUMN usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL;
        RAISE NOTICE 'Added usuario_id column to transferencias table';
    ELSE
        RAISE NOTICE 'usuario_id column already exists in transferencias table';
    END IF;
END $$;

-- Enable RLS
ALTER TABLE transferencias ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DO $$
BEGIN
    DROP POLICY IF EXISTS "Users can view own transfers" ON transferencias;
    DROP POLICY IF EXISTS "Users can insert own transfers" ON transferencias;
    DROP POLICY IF EXISTS "Users can update own transfers" ON transferencias;
    DROP POLICY IF EXISTS "Users can delete own transfers" ON transferencias;
END $$;

-- Create RLS policies
CREATE POLICY "Users can view own transfers" ON transferencias
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Users can insert own transfers" ON transferencias
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Users can update own transfers" ON transferencias
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Users can delete own transfers" ON transferencias
    FOR DELETE USING (auth.uid() = usuario_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_transferencias_usuario_id ON transferencias(usuario_id);
CREATE INDEX IF NOT EXISTS idx_transferencias_data ON transferencias(data_transferencia);

DO $$
BEGIN
    RAISE NOTICE 'Transferencias table setup completed successfully';
END $$;

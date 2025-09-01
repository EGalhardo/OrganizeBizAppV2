-- Ensure transferencias table has the correct schema with usuario_id column
DO $$
BEGIN
    -- Drop the table if it exists and recreate it with the correct schema
    DROP TABLE IF EXISTS public.transferencias CASCADE;
    
    -- Create the transferencias table with the correct schema
    CREATE TABLE public.transferencias (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        data DATE DEFAULT CURRENT_DATE,
        tipo TEXT NOT NULL,
        nome TEXT NOT NULL,
        descricao TEXT,
        quantidade INTEGER DEFAULT 1,
        valor_unitario NUMERIC,
        valor_total NUMERIC NOT NULL,
        metodo_pagamento TEXT NOT NULL,
        status_pagamento TEXT DEFAULT 'Pago',
        entidade_destinataria TEXT,
        conta_origem TEXT,
        conta_destino TEXT,
        numero_referencia TEXT,
        anexo TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Enable RLS
    ALTER TABLE public.transferencias ENABLE ROW LEVEL SECURITY;

    -- Create RLS policies
    CREATE POLICY "Users can view their own transfers" ON public.transferencias
        FOR SELECT USING (auth.uid() = usuario_id);

    CREATE POLICY "Users can insert their own transfers" ON public.transferencias
        FOR INSERT WITH CHECK (auth.uid() = usuario_id);

    CREATE POLICY "Users can update their own transfers" ON public.transferencias
        FOR UPDATE USING (auth.uid() = usuario_id);

    CREATE POLICY "Users can delete their own transfers" ON public.transferencias
        FOR DELETE USING (auth.uid() = usuario_id);

    -- Create indexes for better performance
    CREATE INDEX idx_transferencias_usuario_id ON public.transferencias(usuario_id);
    CREATE INDEX idx_transferencias_data ON public.transferencias(data);
    CREATE INDEX idx_transferencias_tipo ON public.transferencias(tipo);

    RAISE NOTICE 'Transferencias table recreated successfully with correct schema';
END $$;

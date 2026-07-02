-- Create transferencias table with correct schema
DO $$
BEGIN
    -- Create the table if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'transferencias') THEN
        CREATE TABLE public.transferencias (
            id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
            usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
            data DATE DEFAULT CURRENT_DATE,
            tipo TEXT CHECK (tipo IN ('Depósito na Conta', 'Conta Banco-Caixa', 'Conta Empresa-Salários', 'Aplicação Financeira', 'Empréstimo-Trabalhador')) NOT NULL,
            nome TEXT NOT NULL,
            descricao TEXT,
            quantidade INTEGER DEFAULT 1,
            valor_unitario DECIMAL(10,2),
            valor_total DECIMAL(10,2) NOT NULL,
            metodo_pagamento TEXT CHECK (metodo_pagamento IN ('Dinheiro', 'Cartão', 'Digital')) NOT NULL,
            status_pagamento TEXT CHECK (status_pagamento IN ('Pago', 'Não Pago')) DEFAULT 'Pago',
            entidade_destinataria TEXT,
            conta_origem TEXT,
            conta_destino TEXT,
            numero_referencia TEXT,
            anexo TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        RAISE NOTICE 'Transferencias table created successfully';
    ELSE
        RAISE NOTICE 'Transferencias table already exists';
    END IF;
    
    -- Add usuario_id column if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'transferencias' AND column_name = 'usuario_id') THEN
        ALTER TABLE public.transferencias ADD COLUMN usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL;
        RAISE NOTICE 'Added usuario_id column to transferencias table';
    END IF;
END $$;

-- Enable RLS
ALTER TABLE public.transferencias ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own transferencias" ON public.transferencias;
DROP POLICY IF EXISTS "Users can insert own transferencias" ON public.transferencias;
DROP POLICY IF EXISTS "Users can update own transferencias" ON public.transferencias;
DROP POLICY IF EXISTS "Users can delete own transferencias" ON public.transferencias;

-- Create RLS policies
CREATE POLICY "Users can view own transferencias" ON public.transferencias
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Users can insert own transferencias" ON public.transferencias
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Users can update own transferencias" ON public.transferencias
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Users can delete own transferencias" ON public.transferencias
    FOR DELETE USING (auth.uid() = usuario_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_transferencias_usuario_id ON public.transferencias(usuario_id);
CREATE INDEX IF NOT EXISTS idx_transferencias_data ON public.transferencias(data);
CREATE INDEX IF NOT EXISTS idx_transferencias_tipo ON public.transferencias(tipo);
CREATE INDEX IF NOT EXISTS idx_transferencias_status ON public.transferencias(status_pagamento);

DO $$
BEGIN
    RAISE NOTICE 'Transferencias table schema setup completed successfully';
END $$;

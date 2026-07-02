-- Create pagamentos table for payment transactions
CREATE TABLE IF NOT EXISTS public.pagamentos (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    data DATE DEFAULT CURRENT_DATE,
    tipo TEXT CHECK (tipo IN ('Cliente', 'Fornecedor')) NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    quantidade INTEGER DEFAULT 1,
    valor_unitario DECIMAL(10,2),
    valor_total DECIMAL(10,2) NOT NULL,
    metodo_pagamento TEXT CHECK (metodo_pagamento IN ('Dinheiro', 'Cartão', 'Digital')) NOT NULL,
    status_pagamento TEXT CHECK (status_pagamento IN ('Pago', 'Não Pago')) DEFAULT 'Pago',
    entidade_devedora TEXT,
    anexo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;

-- Create policies for pagamentos table
CREATE POLICY "Users can view their own pagamentos" ON public.pagamentos
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Users can insert their own pagamentos" ON public.pagamentos
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Users can update their own pagamentos" ON public.pagamentos
    FOR UPDATE USING (auth.uid() = usuario_id);

CREATE POLICY "Users can delete their own pagamentos" ON public.pagamentos
    FOR DELETE USING (auth.uid() = usuario_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_pagamentos_usuario_id ON public.pagamentos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_pagamentos_data ON public.pagamentos(data);
CREATE INDEX IF NOT EXISTS idx_pagamentos_tipo ON public.pagamentos(tipo);
CREATE INDEX IF NOT EXISTS idx_pagamentos_status ON public.pagamentos(status_pagamento);

-- Create trigger for updated_at
CREATE TRIGGER update_pagamentos_updated_at 
    BEFORE UPDATE ON public.pagamentos 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create storage bucket for payment attachments
INSERT INTO storage.buckets (id, name, public) 
VALUES ('pagamento-attachments', 'pagamento-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies
CREATE POLICY "Users can upload payment attachments" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'pagamento-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view payment attachments" ON storage.objects
    FOR SELECT USING (bucket_id = 'pagamento-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete payment attachments" ON storage.objects
    FOR DELETE USING (bucket_id = 'pagamento-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

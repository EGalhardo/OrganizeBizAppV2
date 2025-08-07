-- Create the metodos_pagamento table
CREATE TABLE metodos_pagamento (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tipo_metodo TEXT NOT NULL, -- 'Multicaixa Express' | 'Pagamento por Referência' | 'Débito Direto' | 'Unitel Money' | 'Cartão' | 'Dinheiro'
  detalhes_metodo JSONB, -- Stores specific details like { "referencia": "...", "entidade": "..." } or { "numero_telefone": "..." }
  is_default BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE metodos_pagamento ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read their own payment methods
CREATE POLICY "Users can view their own payment methods."
  ON metodos_pagamento FOR SELECT
  USING (auth.uid() = user_id);

-- Policy to allow users to insert their own payment methods
CREATE POLICY "Users can create their own payment methods."
  ON metodos_pagamento FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy to allow users to update their own payment methods
CREATE POLICY "Users can update their own payment methods."
  ON metodos_pagamento FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy to allow users to delete their own payment methods
CREATE POLICY "Users can delete their own payment methods."
  ON metodos_pagamento FOR DELETE
  USING (auth.uid() = user_id);

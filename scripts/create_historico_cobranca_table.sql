-- Create the historico_cobranca table
CREATE TABLE historico_cobranca (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  assinatura_id UUID REFERENCES public.assinaturas(id) ON DELETE SET NULL, -- Optional, if linked to a specific subscription
  data_cobranca TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  valor NUMERIC(10, 2) NOT NULL,
  moeda TEXT DEFAULT 'AOA' NOT NULL,
  status TEXT NOT NULL, -- 'pago' | 'pendente' | 'falhou' | 'reembolsado'
  descricao TEXT, -- e.g., 'Renovação de Assinatura Mensal', 'Pagamento de Fatura #XYZ'
  fatura_url TEXT, -- Link to generated invoice PDF
  metodo_pagamento_id UUID REFERENCES public.metodos_pagamento(id) ON DELETE SET NULL, -- Optional, if linked to a specific payment method
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE historico_cobranca ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read their own billing history
CREATE POLICY "Users can view their own billing history."
  ON historico_cobranca FOR SELECT
  USING (auth.uid() = user_id);

-- Policy to allow users to insert their own billing history (e.g., via webhook)
CREATE POLICY "Users can create their own billing history."
  ON historico_cobranca FOR INSERT
  WITH CHECK (auth.uid() = user_id);

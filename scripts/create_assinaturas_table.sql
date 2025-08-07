-- Drop the table if it already exists to allow for recreation
-- Using CASCADE to also drop any dependent objects like foreign key constraints or policies
DROP TABLE IF EXISTS assinaturas CASCADE;
-- It's good practice to specify the schema if not explicitly in the search path
DROP TABLE IF EXISTS public.assinaturas CASCADE; 

-- Create the assinaturas table
CREATE TABLE assinaturas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  plano_id UUID REFERENCES public.planos(id) ON DELETE RESTRICT NOT NULL,
  data_inicio TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  data_fim TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'ativa' NOT NULL, -- 'ativa' | 'cancelada' | 'pendente' | 'expirada'
  tipo_periodo TEXT NOT NULL, -- 'mensal' | 'anual'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE assinaturas ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read their own subscriptions
CREATE POLICY "Users can view their own subscriptions."
  ON assinaturas FOR SELECT
  USING (auth.uid() = user_id);

-- Policy to allow users to insert their own subscriptions
CREATE POLICY "Users can create their own subscriptions."
  ON assinaturas FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy to allow users to update their own subscriptions (e.g., status change)
CREATE POLICY "Users can update their own subscriptions."
  ON assinaturas FOR UPDATE
  USING (auth.uid() = user_id);

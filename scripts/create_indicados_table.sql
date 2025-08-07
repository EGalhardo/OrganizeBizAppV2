-- Create the indicados table
CREATE TABLE indicados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  afiliado_id UUID REFERENCES public.afiliados(id) ON DELETE CASCADE, -- The affiliate who referred this user
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- The user who was referred
  data_indicacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT DEFAULT 'registrado' -- e.g., 'registrado', 'ativo', 'compra_realizada'
);

-- Enable Row Level Security (RLS)
ALTER TABLE indicados ENABLE ROW LEVEL SECURITY;

-- Policy to allow affiliates to view their referred users
CREATE POLICY "Affiliates can view their referred users."
  ON indicados FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.afiliados WHERE id = afiliado_id AND user_id = auth.uid()));

-- Policy to allow anyone to insert a new referred user (e.g., via signup with affiliate link)
CREATE POLICY "Anyone can create a new referred user."
  ON indicados FOR INSERT
  WITH CHECK (true); -- This policy allows insertion, but you might want to refine it based on your signup flow

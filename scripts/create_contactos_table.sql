CREATE TABLE IF NOT EXISTS public.contactos (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT NOT NULL,
    email TEXT,
    telefone TEXT,
    empresa TEXT,
    cargo TEXT,
    notas TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.contactos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON public.contactos
FOR SELECT USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.contactos
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users" ON public.contactos
FOR UPDATE USING (auth.uid() = id); -- Assuming contacts are user-specific or can be updated by owner

CREATE POLICY "Enable delete for authenticated users" ON public.contactos
FOR DELETE USING (auth.uid() = id); -- Assuming contacts are user-specific or can be deleted by owner

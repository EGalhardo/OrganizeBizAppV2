-- Create the tarefas table
CREATE TABLE public.tarefas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,
    data_limite DATE,
    status TEXT DEFAULT 'pendente' NOT NULL, -- 'pendente', 'em progresso', 'concluida'
    prioridade TEXT DEFAULT 'media', -- 'baixa', 'media', 'alta'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.tarefas ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Allow authenticated users to view their own tarefas"
ON public.tarefas FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to insert their own tarefas"
ON public.tarefas FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to update their own tarefas"
ON public.tarefas FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to delete their own tarefas"
ON public.tarefas FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Create the tarefas_agendadas table (linking workers to tasks)
CREATE TABLE public.tarefas_agendadas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    tarefa_id UUID REFERENCES public.tarefas(id) ON DELETE CASCADE NOT NULL,
    trabalhador_id UUID REFERENCES public.trabalhadores(id) ON DELETE CASCADE NOT NULL,
    data_agendamento TIMESTAMP WITH TIME ZONE NOT NULL,
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE (tarefa_id, trabalhador_id, data_agendamento) -- Ensure unique scheduling
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.tarefas_agendadas ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Allow authenticated users to view their own tarefas_agendadas"
ON public.tarefas_agendadas FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to insert their own tarefas_agendadas"
ON public.tarefas_agendadas FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to update their own tarefas_agendadas"
ON public.tarefas_agendadas FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to delete their own tarefas_agendadas"
ON public.tarefas_agendadas FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

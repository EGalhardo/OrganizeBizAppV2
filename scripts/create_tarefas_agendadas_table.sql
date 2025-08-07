CREATE TABLE IF NOT EXISTS tarefas_agendadas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo TEXT NOT NULL,
    descricao TEXT,
    data TEXT NOT NULL, -- Stored as TEXT as per interface, consider DATE for better querying
    hora TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pendente',
    prioridade TEXT NOT NULL DEFAULT 'Média',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

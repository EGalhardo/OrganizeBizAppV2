CREATE TABLE IF NOT EXISTS metas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    modulo TEXT NOT NULL,
    tipo TEXT NOT NULL,
    periodo TEXT NOT NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,
    valor_meta NUMERIC NOT NULL,
    valor_atual NUMERIC DEFAULT 0,
    data_inicio TIMESTAMP WITH TIME ZONE NOT NULL,
    data_fim TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT NOT NULL DEFAULT 'Em Progresso',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE perguntas_frequentes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pergunta TEXT NOT NULL,
    resposta TEXT NOT NULL,
    categoria TEXT,
    ordem INT,
    created_at TIMESTAMPTZ DEFAULT now()
);

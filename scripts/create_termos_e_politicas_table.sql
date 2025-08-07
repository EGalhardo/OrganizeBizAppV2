CREATE TABLE termos_e_politicas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titulo TEXT NOT NULL,
    conteudo TEXT NOT NULL,
    tipo TEXT NOT NULL, -- Ex: 'Termos de Uso', 'Política de Privacidade'
    versao TEXT,
    data_publicacao DATE,
    last_updated TIMESTAMPTZ DEFAULT now()
);

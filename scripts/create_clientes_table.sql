CREATE TABLE IF NOT EXISTS public.clientes (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    contacto TEXT NOT NULL,
    nif TEXT NOT NULL,
    foto TEXT
);

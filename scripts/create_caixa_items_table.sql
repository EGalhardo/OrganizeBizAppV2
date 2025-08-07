CREATE TABLE IF NOT EXISTS public.caixa_items (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    preco_unitario NUMERIC(10, 2) NOT NULL,
    foto TEXT
);

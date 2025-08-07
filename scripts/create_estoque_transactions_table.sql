CREATE TABLE IF NOT EXISTS public.estoque_transactions (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL, -- Storing as TEXT as per new Date().toISOString()
    tipo TEXT NOT NULL, -- 'EntradaStock' | 'SaidaStock'
    nome TEXT NOT NULL,
    quantidade INTEGER NOT NULL,
    valor_total NUMERIC(12, 2) NOT NULL,
    anexo TEXT
);

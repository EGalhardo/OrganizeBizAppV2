CREATE TABLE IF NOT EXISTS public.transferencia_transactions (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL, -- Storing as TEXT as per new Date().toISOString()
    tipo TEXT NOT NULL, -- Specific transfer types
    nome TEXT NOT NULL,
    quantidade INTEGER NOT NULL,
    valor_total NUMERIC(12, 2) NOT NULL,
    metodo_pagamento TEXT NOT NULL, -- 'Dinheiro' | 'Cartão' | 'Digital'
    status_pagamento TEXT NOT NULL, -- 'Pago' | 'Não Pago'
    entidade_devedora TEXT NOT NULL,
    anexo TEXT
);

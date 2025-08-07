CREATE TABLE IF NOT EXISTS public.metas (
    id TEXT PRIMARY KEY,
    modulo TEXT NOT NULL,
    tipo TEXT NOT NULL,
    periodo TEXT NOT NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,
    valor_meta NUMERIC(18, 2) NOT NULL,
    valor_atual NUMERIC(18, 2) DEFAULT 0,
    data_inicio TIMESTAMP WITH TIME ZONE NOT NULL,
    data_fim TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT NOT NULL
);

ALTER TABLE public.metas ENABLE ROW LEVEL SECURITY;

-- Opcional: Adicionar índices para colunas frequentemente consultadas
CREATE INDEX IF NOT EXISTS idx_metas_modulo ON public.metas (modulo);
CREATE INDEX IF NOT EXISTS idx_metas_status ON public.metas (status);

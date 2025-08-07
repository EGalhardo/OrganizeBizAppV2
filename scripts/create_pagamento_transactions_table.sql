CREATE TABLE IF NOT EXISTS pagamento_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  data DATE NOT NULL,
  tipo TEXT NOT NULL, -- 'Cliente' | 'Fornecedor'
  nome TEXT NOT NULL,
  quantidade INTEGER NOT NULL,
  valor_total NUMERIC(10, 2) NOT NULL,
  metodo_pagamento TEXT NOT NULL, -- 'Dinheiro' | 'Cartão' | 'Digital'
  status_pagamento TEXT NOT NULL, -- 'Pago' | 'Não Pago'
  entidade_devedora TEXT,
  anexo TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pagamento_transactions_data ON pagamento_transactions (data);
CREATE INDEX IF NOT EXISTS idx_pagamento_transactions_tipo ON pagamento_transactions (tipo);

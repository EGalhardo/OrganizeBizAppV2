-- Criar tabela para transações de clientes
CREATE TABLE IF NOT EXISTS cliente_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  cliente_id UUID REFERENCES cliente(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('Venda', 'Pagamento', 'Devolução')),
  nome TEXT NOT NULL,
  quantidade INTEGER NOT NULL DEFAULT 1,
  valor_total DECIMAL(10,2) NOT NULL,
  metodo_pagamento TEXT NOT NULL CHECK (metodo_pagamento IN ('Dinheiro', 'Cartão', 'Digital')),
  status_pagamento TEXT NOT NULL CHECK (status_pagamento IN ('Pago', 'Não Pago')),
  entidade_devedora TEXT,
  anexo_url TEXT,
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_cliente_transactions_user_id ON cliente_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_cliente_transactions_cliente_id ON cliente_transactions(cliente_id);
CREATE INDEX IF NOT EXISTS idx_cliente_transactions_status ON cliente_transactions(status_pagamento);
CREATE INDEX IF NOT EXISTS idx_cliente_transactions_created_at ON cliente_transactions(created_at);

-- Ativar Row Level Security
ALTER TABLE cliente_transactions ENABLE ROW LEVEL SECURITY;

-- Política para usuários verem apenas suas próprias transações
CREATE POLICY "Users can view own cliente transactions" ON cliente_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Política para usuários inserirem suas próprias transações
CREATE POLICY "Users can insert own cliente transactions" ON cliente_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Política para usuários atualizarem suas próprias transações
CREATE POLICY "Users can update own cliente transactions" ON cliente_transactions
  FOR UPDATE USING (auth.uid() = user_id);

-- Política para usuários deletarem suas próprias transações
CREATE POLICY "Users can delete own cliente transactions" ON cliente_transactions
  FOR DELETE USING (auth.uid() = user_id);

-- Criar tabela para saldo de clientes (crédito/débito)
CREATE TABLE IF NOT EXISTS cliente_balance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  cliente_id UUID REFERENCES cliente(id) NOT NULL,
  saldo_atual DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_vendas DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_pagamentos DECIMAL(10,2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, cliente_id)
);

-- Ativar RLS para cliente_balance
ALTER TABLE cliente_balance ENABLE ROW LEVEL SECURITY;

-- Políticas para cliente_balance
CREATE POLICY "Users can view own cliente balance" ON cliente_balance
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cliente balance" ON cliente_balance
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cliente balance" ON cliente_balance
  FOR UPDATE USING (auth.uid() = user_id);

-- Função para atualizar saldo do cliente automaticamente
CREATE OR REPLACE FUNCTION update_cliente_balance()
RETURNS TRIGGER AS $$
BEGIN
  -- Inserir ou atualizar saldo do cliente
  INSERT INTO cliente_balance (user_id, cliente_id, saldo_atual, total_vendas, total_pagamentos)
  VALUES (
    NEW.user_id,
    NEW.cliente_id,
    CASE 
      WHEN NEW.tipo = 'Venda' AND NEW.status_pagamento = 'Não Pago' THEN NEW.valor_total
      WHEN NEW.tipo = 'Pagamento' THEN -NEW.valor_total
      ELSE 0
    END,
    CASE WHEN NEW.tipo = 'Venda' THEN NEW.valor_total ELSE 0 END,
    CASE WHEN NEW.tipo = 'Pagamento' THEN NEW.valor_total ELSE 0 END
  )
  ON CONFLICT (user_id, cliente_id)
  DO UPDATE SET
    saldo_atual = cliente_balance.saldo_atual + 
      CASE 
        WHEN NEW.tipo = 'Venda' AND NEW.status_pagamento = 'Não Pago' THEN NEW.valor_total
        WHEN NEW.tipo = 'Pagamento' THEN -NEW.valor_total
        ELSE 0
      END,
    total_vendas = cliente_balance.total_vendas + 
      CASE WHEN NEW.tipo = 'Venda' THEN NEW.valor_total ELSE 0 END,
    total_pagamentos = cliente_balance.total_pagamentos + 
      CASE WHEN NEW.tipo = 'Pagamento' THEN NEW.valor_total ELSE 0 END,
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger para atualizar saldo automaticamente
CREATE TRIGGER trigger_update_cliente_balance
  AFTER INSERT ON cliente_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_cliente_balance();

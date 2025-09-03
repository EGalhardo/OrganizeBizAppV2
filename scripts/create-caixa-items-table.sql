-- Criar tabela para itens do caixa
CREATE TABLE caixa_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  preco_unitario DECIMAL(15,2) NOT NULL CHECK (preco_unitario > 0),
  foto TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX idx_caixa_items_nome ON caixa_items(nome);
CREATE INDEX idx_caixa_items_preco ON caixa_items(preco_unitario);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_caixa_items_updated_at 
    BEFORE UPDATE ON caixa_items 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Políticas RLS para permitir todas as operações
ALTER TABLE caixa_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on caixa_items" ON caixa_items
FOR ALL USING (true) WITH CHECK (true);

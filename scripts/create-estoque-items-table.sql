-- Criar tabela estoque_items para armazenar produtos do estoque
CREATE TABLE estoque_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  preco_unitario DECIMAL(15,2) NOT NULL CHECK (preco_unitario >= 0),
  foto TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX idx_estoque_items_nome ON estoque_items(nome);
CREATE INDEX idx_estoque_items_preco ON estoque_items(preco_unitario);
CREATE INDEX idx_estoque_items_created_at ON estoque_items(created_at);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_estoque_items_updated_at 
    BEFORE UPDATE ON estoque_items 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Políticas RLS para permitir todas as operações
ALTER TABLE estoque_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on estoque_items" ON estoque_items
FOR ALL USING (true) WITH CHECK (true);

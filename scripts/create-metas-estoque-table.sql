-- Criar tabela para metas de estoque
CREATE TABLE metas_estoque (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  modulo VARCHAR(20) NOT NULL DEFAULT 'Estoque' CHECK (modulo = 'Estoque'),
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('TotalStock', 'LowStock', 'HighRotation', 'ProductCount')),
  periodo VARCHAR(10) NOT NULL CHECK (periodo IN ('Mensal', 'Semanal', 'Diária')),
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  valor_meta DECIMAL(15,2) NOT NULL CHECK (valor_meta > 0),
  valor_atual DECIMAL(15,2) DEFAULT 0,
  data_inicio TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  data_fim TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(15) NOT NULL DEFAULT 'Em Progresso' CHECK (status IN ('Em Progresso', 'Concluída', 'Atrasada')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX idx_metas_estoque_tipo ON metas_estoque(tipo);
CREATE INDEX idx_metas_estoque_status ON metas_estoque(status);
CREATE INDEX idx_metas_estoque_data_fim ON metas_estoque(data_fim);
CREATE INDEX idx_metas_estoque_periodo ON metas_estoque(periodo);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_metas_estoque_updated_at 
    BEFORE UPDATE ON metas_estoque 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Políticas RLS para permitir operações
ALTER TABLE metas_estoque ENABLE ROW LEVEL SECURITY;

-- Política para permitir SELECT (leitura)
CREATE POLICY "Allow public read access on metas_estoque" ON metas_estoque
    FOR SELECT USING (true);

-- Política para permitir INSERT (criação)
CREATE POLICY "Allow public insert access on metas_estoque" ON metas_estoque
    FOR INSERT WITH CHECK (true);

-- Política para permitir UPDATE (atualização)
CREATE POLICY "Allow public update access on metas_estoque" ON metas_estoque
    FOR UPDATE USING (true);

-- Política para permitir DELETE (exclusão)
CREATE POLICY "Allow public delete access on metas_estoque" ON metas_estoque
    FOR DELETE USING (true);

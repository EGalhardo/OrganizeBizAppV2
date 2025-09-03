CREATE TABLE metas_fornecedores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  modulo VARCHAR(20) NOT NULL DEFAULT 'Fornecedores' CHECK (modulo = 'Fornecedores'),
  tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('NewSuppliers', 'ActiveSuppliers', 'SupplierPerformance', 'SupplierReliability', 'CostReduction', 'QualityImprovement')),
  periodo VARCHAR(10) NOT NULL CHECK (periodo IN ('Mensal', 'Semanal', 'Diária')),
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  valor_meta DECIMAL(15,2) NOT NULL CHECK (valor_meta > 0 AND valor_meta <= 9999999999999.99),
  valor_atual DECIMAL(15,2) DEFAULT 0,
  data_inicio TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  data_fim TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(15) NOT NULL DEFAULT 'Em Progresso' CHECK (status IN ('Em Progresso', 'Concluída', 'Atrasada')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX idx_metas_fornecedores_tipo ON metas_fornecedores(tipo);
CREATE INDEX idx_metas_fornecedores_status ON metas_fornecedores(status);
CREATE INDEX idx_metas_fornecedores_data_fim ON metas_fornecedores(data_fim);
CREATE INDEX idx_metas_fornecedores_periodo ON metas_fornecedores(periodo);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_metas_fornecedores_updated_at 
    BEFORE UPDATE ON metas_fornecedores 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Políticas RLS para permitir todas as operações
ALTER TABLE metas_fornecedores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on metas_fornecedores" ON metas_fornecedores
FOR ALL USING (true) WITH CHECK (true);

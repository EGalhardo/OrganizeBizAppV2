-- Criar tabela metas_caixa para o módulo Caixa
CREATE TABLE IF NOT EXISTS metas_caixa (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  modulo VARCHAR(20) NOT NULL DEFAULT 'Caixa' CHECK (modulo = 'Caixa'),
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('Receita', 'Despesa', 'Lucro')),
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
CREATE INDEX IF NOT EXISTS idx_metas_caixa_tipo ON metas_caixa(tipo);
CREATE INDEX IF NOT EXISTS idx_metas_caixa_status ON metas_caixa(status);
CREATE INDEX IF NOT EXISTS idx_metas_caixa_data_fim ON metas_caixa(data_fim);
CREATE INDEX IF NOT EXISTS idx_metas_caixa_periodo ON metas_caixa(periodo);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_metas_caixa_updated_at 
    BEFORE UPDATE ON metas_caixa 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Habilitar RLS
ALTER TABLE metas_caixa ENABLE ROW LEVEL SECURITY;

-- Política para permitir todas as operações (inserir, ler, atualizar, deletar)
CREATE POLICY "Allow all operations on metas_caixa" ON metas_caixa
    FOR ALL USING (true) WITH CHECK (true);

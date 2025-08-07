-- Create the planos table
CREATE TABLE planos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome_plano TEXT NOT NULL UNIQUE,
  descricao TEXT,
  preco_mensal NUMERIC(10, 2) NOT NULL,
  preco_anual NUMERIC(10, 2) NOT NULL,
  caracteristicas JSONB, -- e.g., '["Recurso A", "Recurso B"]'
  status TEXT DEFAULT 'ativo' NOT NULL, -- 'ativo' | 'inativo'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert some example plans (optional, for seeding)
INSERT INTO planos (nome_plano, descricao, preco_mensal, preco_anual, caracteristicas) VALUES
('Básico', 'Plano essencial para pequenas empresas', 19.99, 199.99, '["Gestão de Caixa", "Gestão de Estoque", "5 Clientes"]'),
('Pro', 'Plano completo para empresas em crescimento', 49.99, 499.99, '["Todos os recursos do Básico", "Gestão de Fornecedores", "Relatórios Avançados", "Suporte Prioritário"]'),
('Premium', 'Plano para grandes empresas com necessidades avançadas', 99.99, 999.99, '["Todos os recursos do Pro", "Múltiplos Usuários", "Integrações Personalizadas", "Consultoria Dedicada"]');

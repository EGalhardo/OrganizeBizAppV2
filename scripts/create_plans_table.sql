-- Tabela para definir os planos de assinatura disponíveis
CREATE TABLE IF NOT EXISTS plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    price_per_month NUMERIC(18, 2) NOT NULL,
    currency TEXT DEFAULT 'Kz' NOT NULL,
    features TEXT[], -- Array de strings para as funcionalidades
    is_popular BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adiciona um trigger para atualizar 'updated_at' automaticamente
DROP TRIGGER IF EXISTS update_plans_updated_at ON plans;
CREATE TRIGGER update_plans_updated_at
BEFORE UPDATE ON plans
FOR EACH ROW EXECUTE FUNCTION moddatetime('updated_at');

-- Habilita Row Level Security (RLS)
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS (geralmente, planos são públicos para visualização)
DROP POLICY IF EXISTS "Everyone can view plans." ON plans;
CREATE POLICY "Everyone can view plans." ON plans
FOR SELECT USING (TRUE);

-- Para inserção, atualização e exclusão, você pode restringir a administradores
-- Exemplo (descomente e ajuste se tiver um sistema de roles):
-- DROP POLICY IF EXISTS "Admins can manage plans." ON plans;
-- CREATE POLICY "Admins can manage plans." ON plans
-- FOR ALL USING (auth.role() = 'admin');

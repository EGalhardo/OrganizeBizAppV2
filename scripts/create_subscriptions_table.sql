-- Tabela para armazenar as assinaturas dos usuários
CREATE TABLE IF NOT EXISTS subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_id UUID REFERENCES plans(id) ON DELETE CASCADE,
    start_date DATE NOT NULL DEFAULT now(),
    end_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'pending')),
    price_at_subscription NUMERIC(18, 2) NOT NULL, -- Preço do plano no momento da assinatura
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    auto_renew BOOLEAN DEFAULT TRUE,
    last_billed_at TIMESTAMPTZ,
    next_billing_at TIMESTAMPTZ
);

-- Adiciona um trigger para atualizar 'updated_at' automaticamente
DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON subscriptions;
CREATE TRIGGER update_subscriptions_updated_at
BEFORE UPDATE ON subscriptions
FOR EACH ROW EXECUTE FUNCTION moddatetime('updated_at');

-- Habilita Row Level Security (RLS)
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "Users can view their own subscriptions." ON subscriptions;
CREATE POLICY "Users can view their own subscriptions." ON subscriptions
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own subscriptions." ON subscriptions;
CREATE POLICY "Users can create their own subscriptions." ON subscriptions
FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own subscriptions." ON subscriptions;
CREATE POLICY "Users can update their own subscriptions." ON subscriptions
FOR UPDATE USING (auth.uid() = user_id);

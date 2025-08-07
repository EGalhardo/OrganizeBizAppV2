-- Tabela para registrar os pedidos de cancelamento de assinatura
CREATE TABLE IF NOT EXISTS cancellations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
    reason_id UUID REFERENCES cancellation_reasons(id), -- Opcional, se um motivo predefinido for selecionado
    other_reason_text TEXT, -- Se 'Outro' for escolhido
    feedback_text TEXT,
    cancellation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilita Row Level Security (RLS)
ALTER TABLE cancellations ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "Users can view their own cancellations." ON cancellations;
CREATE POLICY "Users can view their own cancellations." ON cancellations
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own cancellations." ON cancellations;
CREATE POLICY "Users can create their own cancellations." ON cancellations
FOR INSERT WITH CHECK (auth.uid() = user_id);

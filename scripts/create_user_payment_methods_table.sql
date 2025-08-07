-- Tabela para armazenar o método de pagamento preferido do usuário
CREATE TABLE IF NOT EXISTS user_payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    method_type TEXT NOT NULL CHECK (method_type IN ('multicaixa-express', 'pagamento-por-referencia', 'debito-direto', 'unitel-money')),
    is_default BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE (user_id, method_type) -- Garante que um usuário não tenha o mesmo método duplicado
);

-- Adiciona um trigger para atualizar 'updated_at' automaticamente
DROP TRIGGER IF EXISTS update_user_payment_methods_updated_at ON user_payment_methods;
CREATE TRIGGER update_user_payment_methods_updated_at
BEFORE UPDATE ON user_payment_methods
FOR EACH ROW EXECUTE FUNCTION moddatetime('updated_at');

-- Habilita Row Level Security (RLS)
ALTER TABLE user_payment_methods ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "Users can view their own payment methods." ON user_payment_methods;
CREATE POLICY "Users can view their own payment methods." ON user_payment_methods
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own payment methods." ON user_payment_methods;
CREATE POLICY "Users can create their own payment methods." ON user_payment_methods
FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own payment methods." ON user_payment_methods;
CREATE POLICY "Users can update their own payment methods." ON user_payment_methods
FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own payment methods." ON user_payment_methods;
CREATE POLICY "Users can delete their own payment methods." ON user_payment_methods
FOR DELETE USING (auth.uid() = user_id);

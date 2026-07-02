-- Criando script para corrigir estrutura da tabela balance e políticas RLS
-- Primeiro, vamos garantir que a tabela balance existe com a estrutura correta
CREATE TABLE IF NOT EXISTS balance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  saldo_atual DECIMAL(15,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela balance_history se não existir
CREATE TABLE IF NOT EXISTS balance_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  saldo_anterior DECIMAL(15,2),
  saldo_novo DECIMAL(15,2),
  diferenca DECIMAL(15,2),
  motivo TEXT,
  alterado_por UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;

-- Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Users can view own balance" ON balance;
DROP POLICY IF EXISTS "Users can insert own balance" ON balance;
DROP POLICY IF EXISTS "Users can update own balance" ON balance;
DROP POLICY IF EXISTS "Users can view own balance history" ON balance_history;
DROP POLICY IF EXISTS "Users can insert own balance history" ON balance_history;

-- Criar políticas RLS corretas
CREATE POLICY "Users can view own balance" ON balance
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own balance" ON balance
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own balance" ON balance
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own balance history" ON balance_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own balance history" ON balance_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Criar trigger para updated_at se não existir
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_balance_updated_at ON balance;
CREATE TRIGGER update_balance_updated_at
    BEFORE UPDATE ON balance
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

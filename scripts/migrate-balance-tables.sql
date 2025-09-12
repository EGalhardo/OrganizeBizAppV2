-- Migração segura para tabelas balance e balance_history
-- Verifica se as tabelas e colunas existem antes de criar

-- Criar tabela balance se não existir
CREATE TABLE IF NOT EXISTS balance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    saldo_atual DECIMAL(15,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(usuario_id)
);

-- Criar tabela balance_history se não existir
CREATE TABLE IF NOT EXISTS balance_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    saldo_anterior DECIMAL(15,2) NOT NULL,
    saldo_novo DECIMAL(15,2) NOT NULL,
    motivo TEXT,
    alterado_por UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adicionar colunas se não existirem (para casos onde a tabela já existe mas está incompleta)
DO $$ 
BEGIN
    -- Verificar e adicionar coluna saldo_atual se não existir
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'balance' AND column_name = 'saldo_atual') THEN
        ALTER TABLE balance ADD COLUMN saldo_atual DECIMAL(15,2) DEFAULT 0.00;
    END IF;
    
    -- Verificar e adicionar coluna usuario_id se não existir
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'balance' AND column_name = 'usuario_id') THEN
        ALTER TABLE balance ADD COLUMN usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Criar função para atualizar updated_at se não existir
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Criar trigger apenas se não existir
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_balance_updated_at') THEN
        CREATE TRIGGER update_balance_updated_at
            BEFORE UPDATE ON balance
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Habilitar RLS
ALTER TABLE balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;

-- Criar políticas RLS se não existirem
DO $$ 
BEGIN
    -- Política para balance
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'balance' AND policyname = 'Users can view own balance') THEN
        CREATE POLICY "Users can view own balance" ON balance
            FOR SELECT USING (auth.uid() = usuario_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'balance' AND policyname = 'Users can update own balance') THEN
        CREATE POLICY "Users can update own balance" ON balance
            FOR ALL USING (auth.uid() = usuario_id);
    END IF;
    
    -- Política para balance_history
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'balance_history' AND policyname = 'Users can view own balance history') THEN
        CREATE POLICY "Users can view own balance history" ON balance_history
            FOR SELECT USING (auth.uid() = usuario_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'balance_history' AND policyname = 'Users can insert own balance history') THEN
        CREATE POLICY "Users can insert own balance history" ON balance_history
            FOR INSERT WITH CHECK (auth.uid() = usuario_id);
    END IF;
END $$;

-- Criar índices para performance se não existirem
CREATE INDEX IF NOT EXISTS idx_balance_usuario_id ON balance(usuario_id);
CREATE INDEX IF NOT EXISTS idx_balance_history_usuario_id ON balance_history(usuario_id);
CREATE INDEX IF NOT EXISTS idx_balance_history_created_at ON balance_history(created_at DESC);

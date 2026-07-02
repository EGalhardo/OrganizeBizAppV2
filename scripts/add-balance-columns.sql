-- Script mais seguro para adicionar apenas as colunas necessárias
-- Adiciona colunas à tabela balance se ela existir, ou cria a tabela se não existir

DO $$ 
BEGIN
    -- Verifica se a tabela balance existe
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance') THEN
        -- Adiciona colunas se não existirem
        IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'balance' AND column_name = 'usuario_id') THEN
            ALTER TABLE balance ADD COLUMN usuario_id UUID REFERENCES auth.users(id);
        END IF;
        
        IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'balance' AND column_name = 'saldo_atual') THEN
            ALTER TABLE balance ADD COLUMN saldo_atual DECIMAL(15,2) DEFAULT 0.00;
        END IF;
        
        IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'balance' AND column_name = 'updated_at') THEN
            ALTER TABLE balance ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
        END IF;
        
        IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'balance' AND column_name = 'created_at') THEN
            ALTER TABLE balance ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
        END IF;
    ELSE
        -- Cria a tabela balance se não existir
        CREATE TABLE balance (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            usuario_id UUID REFERENCES auth.users(id) UNIQUE NOT NULL,
            saldo_atual DECIMAL(15,2) DEFAULT 0.00 NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
    END IF;
    
    -- Cria a tabela balance_history se não existir
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'balance_history') THEN
        CREATE TABLE balance_history (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            usuario_id UUID REFERENCES auth.users(id) NOT NULL,
            saldo_anterior DECIMAL(15,2) NOT NULL,
            saldo_novo DECIMAL(15,2) NOT NULL,
            motivo TEXT,
            alterado_por UUID REFERENCES auth.users(id),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
    END IF;
END $$;

-- Habilita RLS nas tabelas
ALTER TABLE balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE balance_history ENABLE ROW LEVEL SECURITY;

-- Cria políticas RLS se não existirem
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'balance' AND policyname = 'Users can view own balance') THEN
        CREATE POLICY "Users can view own balance" ON balance FOR SELECT USING (auth.uid() = usuario_id);
    END IF;
    
    IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'balance' AND policyname = 'Users can update own balance') THEN
        CREATE POLICY "Users can update own balance" ON balance FOR ALL USING (auth.uid() = usuario_id);
    END IF;
    
    IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'balance_history' AND policyname = 'Users can view own balance history') THEN
        CREATE POLICY "Users can view own balance history" ON balance_history FOR SELECT USING (auth.uid() = usuario_id);
    END IF;
    
    IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'balance_history' AND policyname = 'Users can insert own balance history') THEN
        CREATE POLICY "Users can insert own balance history" ON balance_history FOR INSERT WITH CHECK (auth.uid() = usuario_id);
    END IF;
END $$;

-- Tabela de saldo do usuário
CREATE TABLE IF NOT EXISTS public.balance (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL UNIQUE,
    saldo_atual DECIMAL(10,2) DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de histórico de alterações de saldo
CREATE TABLE IF NOT EXISTS public.balance_history (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    saldo_anterior DECIMAL(10,2) NOT NULL,
    saldo_novo DECIMAL(10,2) NOT NULL,
    diferenca DECIMAL(10,2) NOT NULL,
    motivo TEXT NOT NULL,
    alterado_por UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger para atualizar updated_at na tabela balance
CREATE TRIGGER update_balance_updated_at 
    BEFORE UPDATE ON public.balance 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_balance_usuario_id ON public.balance(usuario_id);
CREATE INDEX IF NOT EXISTS idx_balance_history_usuario_id ON public.balance_history(usuario_id);
CREATE INDEX IF NOT EXISTS idx_balance_history_created_at ON public.balance_history(created_at);

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.balance_history ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para balance
CREATE POLICY "Usuários podem ver apenas seu próprio saldo" ON public.balance
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir apenas seu próprio saldo" ON public.balance
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem atualizar apenas seu próprio saldo" ON public.balance
    FOR UPDATE USING (auth.uid() = usuario_id);

-- Políticas RLS para balance_history
CREATE POLICY "Usuários podem ver apenas seu próprio histórico" ON public.balance_history
    FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Usuários podem inserir apenas seu próprio histórico" ON public.balance_history
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

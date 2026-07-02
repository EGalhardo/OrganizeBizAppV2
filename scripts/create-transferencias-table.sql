-- Criar tabela de transferências
CREATE TABLE IF NOT EXISTS public.transferencias (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id UUID REFERENCES public.usuarios(id) ON DELETE CASCADE NOT NULL,
    data DATE DEFAULT CURRENT_DATE,
    tipo TEXT CHECK (tipo IN ('Depósito na Conta', 'Conta Banco-Caixa', 'Conta Empresa-Salários', 'Aplicação Financeira', 'Empréstimo-Trabalhador')) NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    quantidade INTEGER DEFAULT 1,
    valor_unitario DECIMAL(10,2),
    valor_total DECIMAL(10,2) NOT NULL,
    metodo_pagamento TEXT CHECK (metodo_pagamento IN ('Dinheiro', 'Cartão', 'Digital')) NOT NULL,
    status_pagamento TEXT CHECK (status_pagamento IN ('Pago', 'Não Pago')) DEFAULT 'Pago',
    entidade_destinataria TEXT,
    conta_origem TEXT,
    conta_destino TEXT,
    numero_referencia TEXT,
    anexo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.transferencias ENABLE ROW LEVEL SECURITY;

-- Política para usuários autenticados verem apenas seus próprios dados
CREATE POLICY "Users can view own transferencias" ON public.transferencias
    FOR SELECT USING (auth.uid() = usuario_id);

-- Política para usuários autenticados inserirem seus próprios dados
CREATE POLICY "Users can insert own transferencias" ON public.transferencias
    FOR INSERT WITH CHECK (auth.uid() = usuario_id);

-- Política para usuários autenticados atualizarem seus próprios dados
CREATE POLICY "Users can update own transferencias" ON public.transferencias
    FOR UPDATE USING (auth.uid() = usuario_id);

-- Política para usuários autenticados deletarem seus próprios dados
CREATE POLICY "Users can delete own transferencias" ON public.transferencias
    FOR DELETE USING (auth.uid() = usuario_id);

-- Trigger para atualizar updated_at automaticamente
CREATE TRIGGER update_transferencias_updated_at 
    BEFORE UPDATE ON public.transferencias 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Função para validar saldo antes de transferência
CREATE OR REPLACE FUNCTION validate_transfer_balance()
RETURNS TRIGGER AS $$
DECLARE
    current_balance DECIMAL(10,2);
    caixa_balance DECIMAL(10,2);
BEGIN
    -- Validar saldo apenas para transferências de saída (débito)
    IF NEW.tipo IN ('Conta Banco-Caixa', 'Conta Empresa-Salários', 'Aplicação Financeira', 'Empréstimo-Trabalhador') THEN
        -- Calcular saldo atual do caixa
        SELECT COALESCE(SUM(
            CASE 
                WHEN tipo = 'Receita' THEN valor_total
                WHEN tipo = 'Despesa' THEN -valor_total
                ELSE 0
            END
        ), 0) INTO caixa_balance
        FROM public.caixa_transactions
        WHERE usuario_id = NEW.usuario_id;
        
        -- Verificar se há saldo suficiente
        IF caixa_balance < NEW.valor_total THEN
            RAISE EXCEPTION 'Saldo insuficiente para realizar a transferência. Saldo atual: %', caixa_balance;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para validar saldo antes de inserir transferência
CREATE TRIGGER validate_transfer_balance_trigger
    BEFORE INSERT ON public.transferencias
    FOR EACH ROW EXECUTE FUNCTION validate_transfer_balance();

-- Índices para melhor performance
CREATE INDEX idx_transferencias_usuario_id ON public.transferencias(usuario_id);
CREATE INDEX idx_transferencias_data ON public.transferencias(data);
CREATE INDEX idx_transferencias_tipo ON public.transferencias(tipo);
CREATE INDEX idx_transferencias_status ON public.transferencias(status_pagamento);

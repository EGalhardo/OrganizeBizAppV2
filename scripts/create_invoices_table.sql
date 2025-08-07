-- Tabela para armazenar as faturas geradas
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL, -- Se a assinatura for deletada, a fatura permanece
    invoice_number TEXT NOT NULL UNIQUE,
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE,
    total_amount NUMERIC NOT NULL,
    currency TEXT NOT NULL DEFAULT 'AOA',
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'refunded')),
    payment_method_id UUID REFERENCES user_payment_methods(id) ON DELETE SET NULL,
    invoice_pdf_url TEXT, -- URL para o PDF da fatura
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adiciona um trigger para atualizar 'updated_at' automaticamente
DROP TRIGGER IF EXISTS update_invoices_updated_at ON invoices;
CREATE TRIGGER update_invoices_updated_at
BEFORE UPDATE ON invoices
FOR EACH ROW EXECUTE FUNCTION moddatetime('updated_at');

-- Habilita Row Level Security (RLS)
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "Users can view their own invoices." ON invoices;
CREATE POLICY "Users can view their own invoices." ON invoices
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own invoices." ON invoices;
CREATE POLICY "Users can insert their own invoices." ON invoices
FOR INSERT WITH CHECK (auth.uid() = user_id);

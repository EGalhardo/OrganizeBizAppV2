-- Reordered script to ensure table creation before policies and added error handling
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own messages" ON public.mensagens;
DROP POLICY IF EXISTS "Users can send messages" ON public.mensagens;
DROP POLICY IF EXISTS "Users can update received messages" ON public.mensagens;
DROP POLICY IF EXISTS "Users can delete their own messages" ON public.mensagens;

-- Create messages table for internal chat system
CREATE TABLE IF NOT EXISTS public.mensagens (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    remetente TEXT NOT NULL,
    destinatario TEXT NOT NULL,
    assunto TEXT NOT NULL,
    conteudo TEXT NOT NULL,
    lida BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on the table
ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for messages (only after table exists)
CREATE POLICY "Users can view their own messages" ON public.mensagens
    FOR SELECT USING (auth.uid()::text = remetente OR auth.uid()::text = destinatario);

CREATE POLICY "Users can send messages" ON public.mensagens
    FOR INSERT WITH CHECK (auth.uid()::text = remetente);

CREATE POLICY "Users can update received messages" ON public.mensagens
    FOR UPDATE USING (auth.uid()::text = destinatario);

CREATE POLICY "Users can delete their own messages" ON public.mensagens
    FOR DELETE USING (auth.uid()::text = remetente OR auth.uid()::text = destinatario);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_mensagens_remetente ON public.mensagens(remetente);
CREATE INDEX IF NOT EXISTS idx_mensagens_destinatario ON public.mensagens(destinatario);
CREATE INDEX IF NOT EXISTS idx_mensagens_created_at ON public.mensagens(created_at);
CREATE INDEX IF NOT EXISTS idx_mensagens_lida ON public.mensagens(lida);

-- Insert sample messages (only if table is empty)
INSERT INTO public.mensagens (remetente, destinatario, assunto, conteudo, lida) 
SELECT 'Sistema OrganizeBiz', 'user@example.com', 'Bem-vindo à sua central de mensagens!', 'Olá! Bem-vindo à sua central de mensagens da OrganizeBiz. Estamos aqui para ajudar com qualquer dúvida ou suporte que você precisar.', false
WHERE NOT EXISTS (SELECT 1 FROM public.mensagens LIMIT 1);

INSERT INTO public.mensagens (remetente, destinatario, assunto, conteudo, lida) 
SELECT 'Suporte Técnico', 'user@example.com', 'Atualização do sistema', 'Informamos que o sistema será atualizado na próxima madrugada. Não haverá interrupção dos serviços.', false
WHERE NOT EXISTS (SELECT 1 FROM public.mensagens WHERE assunto = 'Atualização do sistema');

INSERT INTO public.mensagens (remetente, destinatario, assunto, conteudo, lida) 
SELECT 'Notificações', 'user@example.com', 'Relatório mensal disponível', 'Seu relatório mensal de atividades está disponível na seção de relatórios.', true
WHERE NOT EXISTS (SELECT 1 FROM public.mensagens WHERE assunto = 'Relatório mensal disponível');

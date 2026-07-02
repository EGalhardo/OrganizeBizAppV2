-- Script robusto para criar tabela de mensagens
-- Remove completamente a tabela se existir e recria do zero

-- Remove a tabela completamente se existir (isso remove automaticamente todas as políticas)
DROP TABLE IF EXISTS public.mensagens CASCADE;

-- Cria a tabela de mensagens do zero
CREATE TABLE public.mensagens (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    remetente TEXT NOT NULL,
    destinatario TEXT NOT NULL,
    assunto TEXT NOT NULL,
    conteudo TEXT NOT NULL,
    lida BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ativa RLS na tabela
ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;

-- Cria as políticas RLS
CREATE POLICY "Users can view their own messages" ON public.mensagens
    FOR SELECT USING (auth.uid()::text = remetente OR auth.uid()::text = destinatario);

CREATE POLICY "Users can send messages" ON public.mensagens
    FOR INSERT WITH CHECK (auth.uid()::text = remetente);

CREATE POLICY "Users can update received messages" ON public.mensagens
    FOR UPDATE USING (auth.uid()::text = destinatario);

CREATE POLICY "Users can delete their own messages" ON public.mensagens
    FOR DELETE USING (auth.uid()::text = remetente OR auth.uid()::text = destinatario);

-- Cria índices para melhor performance
CREATE INDEX idx_mensagens_remetente ON public.mensagens(remetente);
CREATE INDEX idx_mensagens_destinatario ON public.mensagens(destinatario);
CREATE INDEX idx_mensagens_created_at ON public.mensagens(created_at);
CREATE INDEX idx_mensagens_lida ON public.mensagens(lida);

-- Insere dados de exemplo
INSERT INTO public.mensagens (remetente, destinatario, assunto, conteudo, lida) VALUES
('Sistema OrganizeBiz', 'user@example.com', 'Bem-vindo à sua central de mensagens!', 'Olá! Bem-vindo à sua central de mensagens da OrganizeBiz. Estamos aqui para ajudar com qualquer dúvida ou suporte que você precisar.', false),
('Suporte Técnico', 'user@example.com', 'Atualização do sistema', 'Informamos que o sistema será atualizado na próxima madrugada. Não haverá interrupção dos serviços.', false),
('Notificações', 'user@example.com', 'Relatório mensal disponível', 'Seu relatório mensal de atividades está disponível na seção de relatórios.', true);

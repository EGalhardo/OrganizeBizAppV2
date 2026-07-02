-- Create user settings table for storing notification preferences
CREATE TABLE IF NOT EXISTS public.user_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL, -- Changed from TEXT to UUID to match auth.uid() type
    settings JSONB NOT NULL DEFAULT '{
        "alertasSistema": true,
        "notificacoesEmail": true,
        "notificacoesNavegador": false,
        "lembretesDiarios": true,
        "lembretesEventos": true,
        "lembretesAniversarios": false,
        "modoNaoPerturbe": false,
        "horarioInicio": "22:00",
        "horarioFim": "07:00"
    }'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own settings" ON public.user_settings
    FOR SELECT USING (auth.uid() = user_id); -- Removed ::text cast since both are now UUID

CREATE POLICY "Users can update their own settings" ON public.user_settings
    FOR ALL USING (auth.uid() = user_id); -- Removed ::text cast since both are now UUID

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_settings_user_id ON public.user_settings(user_id);
CREATE INDEX IF NOT EXISTS idx_user_settings_updated_at ON public.user_settings(updated_at);

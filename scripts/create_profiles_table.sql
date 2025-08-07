-- Tabela para armazenar informações de perfil do usuário e da empresa
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    first_name TEXT,
    last_name TEXT,
    whatsapp_contact TEXT,
    nif TEXT,
    company_name TEXT,
    company_logo_url TEXT,
    date_of_birth DATE,
    address TEXT,
    signature TEXT,
    status TEXT DEFAULT 'active'
);

-- Adiciona um trigger para atualizar 'updated_at' automaticamente
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION moddatetime('updated_at');

-- Habilita Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
DROP POLICY IF EXISTS "Users can view their own profile." ON profiles;
CREATE POLICY "Users can view their own profile." ON profiles
FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile." ON profiles;
CREATE POLICY "Users can update their own profile." ON profiles
FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can create their own profile." ON profiles;
CREATE POLICY "Users can create their own profile." ON profiles
FOR INSERT WITH CHECK (auth.uid() = id);

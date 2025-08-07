-- Habilitar RLS na tabela 'profiles' (se já estiver habilitado, este comando não fará nada)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Política para permitir que usuários autenticados selecionem (leiam) seus próprios perfis
CREATE POLICY "Allow authenticated users to view their own profile"
ON profiles FOR SELECT TO authenticated USING (
  id = auth.uid()
);

-- Política para permitir que usuários autenticados insiram (criem) seus próprios perfis
CREATE POLICY "Allow authenticated users to create their own profile"
ON profiles FOR INSERT TO authenticated WITH CHECK (
  id = auth.uid()
);

-- Política para permitir que usuários autenticados atualizem seus próprios perfis
CREATE POLICY "Allow authenticated users to update their own profile"
ON profiles FOR UPDATE TO authenticated USING (
  id = auth.uid()
) WITH CHECK (
  id = auth.uid()
);

-- Política para permitir que usuários autenticados deletem seus próprios perfis
CREATE POLICY "Allow authenticated users to delete their own profile"
ON profiles FOR DELETE TO authenticated USING (
  id = auth.uid()
);

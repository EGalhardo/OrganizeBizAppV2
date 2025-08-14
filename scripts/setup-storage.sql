-- Criar bucket para avatars se não existir
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Criar bucket para company logos se não existir
INSERT INTO storage.buckets (id, name, public)
VALUES ('company-logo', 'company-logo', true)
ON CONFLICT (id) DO NOTHING;

-- Políticas para o bucket avatars
-- Permitir que usuários autenticados façam upload
CREATE POLICY "Usuários podem fazer upload de avatars" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

-- Permitir que todos vejam os avatars (público)
CREATE POLICY "Avatars são públicos" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

-- Permitir que usuários deletem seus próprios avatars
CREATE POLICY "Usuários podem deletar seus avatars" ON storage.objects
FOR DELETE USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Políticas para o bucket company-logo
-- Permitir que usuários autenticados façam upload
CREATE POLICY "Usuários podem fazer upload de logos" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'company-logo' AND
  auth.role() = 'authenticated'
);

-- Permitir que todos vejam os logos (público)
CREATE POLICY "Logos são públicos" ON storage.objects
FOR SELECT USING (bucket_id = 'company-logo');

-- Permitir que usuários deletem seus próprios logos
CREATE POLICY "Usuários podem deletar seus logos" ON storage.objects
FOR DELETE USING (
  bucket_id = 'company-logo' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

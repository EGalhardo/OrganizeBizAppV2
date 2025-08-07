-- Habilitar RLS no bucket de objetos 'profile-image'
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Política para permitir que usuários autenticados insiram (upload) suas próprias fotos de perfil
CREATE POLICY "Allow authenticated users to upload their own profile image"
ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'profile-image' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que usuários autenticados atualizem suas próprias fotos de perfil
ON storage.objects FOR UPDATE TO authenticated USING (
  bucket_id = 'profile-image' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que usuários autenticados visualizem fotos de perfil
CREATE POLICY "Allow authenticated users to view profile images"
ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'profile-image'
);

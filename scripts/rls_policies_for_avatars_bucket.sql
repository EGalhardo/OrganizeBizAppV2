-- Habilitar RLS no bucket de objetos 'avatars'
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Política para permitir que usuários autenticados insiram (upload) suas próprias imagens de avatar
CREATE POLICY "Allow authenticated users to upload their own avatars"
ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que usuários autenticados atualizem suas próprias imagens de avatar
CREATE POLICY "Allow authenticated users to update their own avatars"
ON storage.objects FOR UPDATE TO authenticated USING (
  bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que usuários autenticados visualizem imagens de avatar
CREATE POLICY "Allow authenticated users to view avatars"
ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'avatars'
);

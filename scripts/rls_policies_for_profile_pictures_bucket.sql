-- Habilitar RLS no bucket de objetos 'profile-pictures'
-- Este comando habilita o RLS na tabela storage.objects, que é onde as políticas são aplicadas.
-- Ele precisa ser executado uma vez para cada bucket que você deseja proteger com RLS.
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Política para permitir que usuários autenticados insiram (upload) suas próprias fotos de perfil
CREATE POLICY "Allow authenticated users to upload their own profile pictures"
ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'profile-pictures' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que usuários autenticados atualizem suas próprias fotos de perfil
CREATE POLICY "Allow authenticated users to update their own profile pictures"
ON storage.objects FOR UPDATE TO authenticated USING (
  bucket_id = 'profile-pictures' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que usuários autenticados visualizem fotos de perfil
-- Se você quiser que as fotos de perfil sejam públicas, mude 'TO authenticated' para 'TO authenticated, anon'
-- e 'USING (bucket_id = 'profile-pictures')' para 'USING (true)'
CREATE POLICY "Allow authenticated users to view profile pictures"
ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'profile-pictures'
);

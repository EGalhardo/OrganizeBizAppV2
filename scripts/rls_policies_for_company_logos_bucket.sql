-- Habilitar RLS no bucket de objetos 'company-logos'
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Política para permitir que usuários autenticados insiram (upload) seus próprios logotipos de empresa
CREATE POLICY "Allow authenticated users to upload their own company logo"
ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'company-logos' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que usuários autenticados atualizem seus próprios logotipos de empresa
CREATE POLICY "Allow authenticated users to update their own company logo"
ON storage.objects FOR UPDATE TO authenticated USING (
  bucket_id = 'company-logos' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que usuários autenticados visualizem logotipos de empresa
CREATE POLICY "Allow authenticated users to view company logos"
ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'company-logos'
);

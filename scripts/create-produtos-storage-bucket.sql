-- Criar bucket para produtos se não existir
INSERT INTO storage.buckets (id, name, public)
VALUES ('produtos', 'produtos', true)
ON CONFLICT (id) DO NOTHING;

-- Políticas para o bucket produtos
-- Permitir que usuários autenticados façam upload
CREATE POLICY "Usuários podem fazer upload de produtos" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'produtos' AND
  auth.role() = 'authenticated'
);

-- Permitir que todos vejam as imagens de produtos (público)
CREATE POLICY "Imagens de produtos são públicas" ON storage.objects
FOR SELECT USING (bucket_id = 'produtos');

-- Permitir que usuários deletem suas próprias imagens de produtos
CREATE POLICY "Usuários podem deletar suas imagens de produtos" ON storage.objects
FOR DELETE USING (
  bucket_id = 'produtos' AND
  auth.role() = 'authenticated'
);

-- Permitir que usuários atualizem suas próprias imagens de produtos
CREATE POLICY "Usuários podem atualizar suas imagens de produtos" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'produtos' AND
  auth.role() = 'authenticated'
);

-- Create storage bucket for reports
INSERT INTO storage.buckets (id, name, public)
VALUES ('reports', 'reports', true);

-- Set up RLS policies for reports bucket
CREATE POLICY "Allow public read access to reports" ON storage.objects
FOR SELECT USING (bucket_id = 'reports');

CREATE POLICY "Allow authenticated users to upload reports" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'reports' AND auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update their reports" ON storage.objects
FOR UPDATE USING (bucket_id = 'reports' AND auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete their reports" ON storage.objects
FOR DELETE USING (bucket_id = 'reports' AND auth.role() = 'authenticated');

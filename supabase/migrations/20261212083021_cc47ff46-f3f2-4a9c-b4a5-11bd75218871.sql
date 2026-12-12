DROP POLICY IF EXISTS "logos read" ON storage.objects;
CREATE POLICY "logos read own folder" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'logos' AND (storage.foldername(name))[1] = auth.uid()::text);
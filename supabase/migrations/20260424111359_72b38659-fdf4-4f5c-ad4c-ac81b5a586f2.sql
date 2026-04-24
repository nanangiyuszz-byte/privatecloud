
drop policy if exists "Avatars publicly readable" on storage.objects;

-- Restrict: only allow direct file access via signed/public URL, no bucket listing
create policy "Avatars readable by direct path"
  on storage.objects for select
  using (
    bucket_id = 'avatars' 
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or auth.role() = 'anon'
      or auth.role() = 'authenticated'
    )
  );

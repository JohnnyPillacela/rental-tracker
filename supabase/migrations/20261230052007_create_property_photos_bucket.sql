-- Private bucket for property cover photos.
-- Object path: {user_id}/{property_id}/cover.{ext}
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'property-photos',
  'property-photos',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
);

-- Users can only access files inside their own {user_id}/ folder.
create policy "users_manage_own_property_photos"
on storage.objects
for all
to authenticated
using (
  bucket_id = 'property-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'property-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
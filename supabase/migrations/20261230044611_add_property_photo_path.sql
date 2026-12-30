

-- Path of the cover photo inside the property-photos storage bucket.
-- Example: {user_id}/{property_id}/cover.jpg
-- Null means no photo: the UI shows the street number instead.
alter table public.properties
  add column photo_path text,
  add constraint properties_photo_path_not_blank
    check (
      photo_path is null
      or length(trim(photo_path)) > 0
    );

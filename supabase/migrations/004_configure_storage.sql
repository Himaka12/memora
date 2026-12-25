-- MEMORA — Migration 004: private Storage bucket and access policies
-- Depends on migrations 001–003.
--
-- Object path convention: <user_id>/<item_id>/<random_filename>
-- Metadata is stored in public.item_attachments; objects themselves live here.

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'memory-media',
  'memory-media',
  false,
  8388608,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/heic',
    'image/heif',
    'image/avif'
  ]
)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Upload: the path must contain exactly two folders. Folder 1 must be the
-- caller's UUID and folder 2 must be an item owned by that same caller.
create policy "memory_media_insert_own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'memory-media'
  and array_length(storage.foldername(name), 1) = 2
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and exists (
    select 1
    from public.items as i
    where i.id::text = (storage.foldername(name))[2]
      and i.user_id = (select auth.uid())
  )
);

-- Read/list/download or create a signed URL. Do not depend on the item row
-- still existing: own-folder cleanup must work after an item was deleted.
create policy "memory_media_select_own"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'memory-media'
  and array_length(storage.foldername(name), 1) = 2
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and owner_id = (select auth.uid()::text)
);

-- Delete: ownership is checked against both the folder and Storage's
-- immutable owner_id. A missing object is treated as already deleted by
-- the retryable cleanup flow.
create policy "memory_media_delete_own"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'memory-media'
  and array_length(storage.foldername(name), 1) = 2
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and owner_id = (select auth.uid()::text)
);

-- No UPDATE policy: replacement uploads go to a new object path, after which
-- the old object is removed.

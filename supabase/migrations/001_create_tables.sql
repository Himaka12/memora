-- MEMORA — Migration 001: core tables, ownership, constraints and deletion rules
-- Apply in order: 001 -> 002 -> 003 -> 004
-- Target: Supabase-hosted PostgreSQL 17.12
--
-- Parent tables are created before the tables that reference them.
-- Every user-owned table gets user_id from auth.uid() and cascades on user deletion.
-- Each table is locked immediately after creation so Supabase's default table
-- grants cannot expose it between this migration and migration 003.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint categories_user_id_id_key unique (user_id, id),
  constraint categories_name_length_check
    check (char_length(btrim(name)) between 1 and 40)
);

alter table public.categories enable row level security;
revoke all privileges on table public.categories
  from public, anon, authenticated;

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint tags_user_id_id_key unique (user_id, id),
  constraint tags_name_length_check
    check (char_length(btrim(name)) between 1 and 40)
);

alter table public.tags enable row level security;
revoke all privileges on table public.tags
  from public, anon, authenticated;

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  name text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint collections_user_id_id_key unique (user_id, id),
  constraint collections_name_length_check
    check (char_length(btrim(name)) between 1 and 80)
);

alter table public.collections enable row level security;
revoke all privileges on table public.collections
  from public, anon, authenticated;

create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  title text not null,
  description text not null default '',
  item_type text not null,
  category_id uuid null,
  personal_notes text not null default '',
  source_url text null,
  workflow_state text not null default 'inbox',
  status text null,
  rating numeric(3, 1) null,
  is_favorite boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint items_user_id_id_key unique (user_id, id),
  constraint items_title_length_check
    check (char_length(btrim(title)) between 1 and 120),
  constraint items_item_type_check
    check (item_type in (
      'image',
      'link',
      'note',
      'idea',
      'movie',
      'tv_show',
      'music',
      'product',
      'other'
    )),
  constraint items_workflow_state_check
    check (workflow_state in ('inbox', 'organized', 'archived')),
  constraint items_status_length_check
    check (status is null or char_length(btrim(status)) between 1 and 40),
  constraint items_source_url_protocol_check
    check (source_url is null or source_url ~* '^https?://'),
  constraint items_rating_range_check
    check (rating is null or (rating >= 0 and rating <= 10)),
  constraint items_metadata_object_check
    check (jsonb_typeof(metadata) = 'object'),

  -- PostgreSQL 15+ column list: deleting a category clears only category_id.
  -- A plain ON DELETE SET NULL would also try to null user_id and fail.
  constraint items_category_owner_fk
    foreign key (user_id, category_id)
    references public.categories (user_id, id)
    on delete set null (category_id)
);

alter table public.items enable row level security;
revoke all privileges on table public.items
  from public, anon, authenticated;

create table public.item_tags (
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  item_id uuid not null,
  tag_id uuid not null,
  created_at timestamptz not null default now(),

  constraint item_tags_pkey primary key (item_id, tag_id),
  constraint item_tags_owner_item_fk
    foreign key (user_id, item_id)
    references public.items (user_id, id)
    on delete cascade,
  constraint item_tags_owner_tag_fk
    foreign key (user_id, tag_id)
    references public.tags (user_id, id)
    on delete cascade
);

alter table public.item_tags enable row level security;
revoke all privileges on table public.item_tags
  from public, anon, authenticated;

create table public.collection_items (
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  collection_id uuid not null,
  item_id uuid not null,
  added_at timestamptz not null default now(),

  constraint collection_items_pkey primary key (collection_id, item_id),
  constraint collection_items_owner_collection_fk
    foreign key (user_id, collection_id)
    references public.collections (user_id, id)
    on delete cascade,
  constraint collection_items_owner_item_fk
    foreign key (user_id, item_id)
    references public.items (user_id, id)
    on delete cascade
);

alter table public.collection_items enable row level security;
revoke all privileges on table public.collection_items
  from public, anon, authenticated;

create table public.item_attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  item_id uuid not null,
  bucket text not null default 'memory-media',
  object_path text not null,
  kind text not null default 'cover',
  upload_state text not null default 'pending',
  mime_type text not null,
  byte_size bigint not null,
  width integer null,
  height integer null,
  original_file_name text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint item_attachments_bucket_check
    check (bucket = 'memory-media'),
  constraint item_attachments_kind_check
    check (kind in ('cover', 'gallery')),
  constraint item_attachments_upload_state_check
    check (upload_state in ('pending', 'ready', 'deleting')),
  constraint item_attachments_mime_type_check
    check (mime_type in (
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/heic',
      'image/heif',
      'image/avif'
    )),
  constraint item_attachments_byte_size_check
    check (byte_size between 1 and 8388608),
  constraint item_attachments_width_check
    check (width is null or width > 0),
  constraint item_attachments_height_check
    check (height is null or height > 0),
  constraint item_attachments_original_file_name_length_check
    check (
      original_file_name is null
      or char_length(btrim(original_file_name)) between 1 and 255
    ),
  constraint item_attachments_bucket_path_key
    unique (bucket, object_path),
  constraint item_attachments_owner_item_fk
    foreign key (user_id, item_id)
    references public.items (user_id, id)
    on delete cascade,
  constraint item_attachments_path_check
    check (
      object_path ~ (
        '^' || user_id::text || '/' || item_id::text || '/[^/[:space:]]+$'
      )
      and position('..' in object_path) = 0
    )
);

alter table public.item_attachments enable row level security;
revoke all privileges on table public.item_attachments
  from public, anon, authenticated;

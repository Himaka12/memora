-- MEMORA — Migration 002: indexes, updated_at function and triggers
-- Depends on migration 001.

-- Case-insensitive uniqueness within each user's vocabulary.
create unique index categories_user_name_ci_key
  on public.categories (user_id, lower(btrim(name)));

create unique index tags_user_name_ci_key
  on public.tags (user_id, lower(btrim(name)));

create unique index collections_user_name_ci_key
  on public.collections (user_id, lower(btrim(name)));

-- Main Library and filter lookups.
create index items_user_created_at_idx
  on public.items (user_id, created_at desc);

create index items_user_workflow_state_idx
  on public.items (user_id, workflow_state);

create index items_user_item_type_idx
  on public.items (user_id, item_type);

create index items_user_category_id_idx
  on public.items (user_id, category_id);

-- Reverse lookups and owner-scoped policy filtering for join tables.
create index item_tags_user_tag_id_idx
  on public.item_tags (user_id, tag_id);

create index collection_items_user_item_id_idx
  on public.collection_items (user_id, item_id);

-- Attachment listing, cleanup and the single-ready-cover rule.
create index item_attachments_user_item_id_idx
  on public.item_attachments (user_id, item_id);

create index item_attachments_upload_state_updated_at_idx
  on public.item_attachments (upload_state, updated_at);

create unique index item_attachments_one_ready_cover_key
  on public.item_attachments (item_id)
  where kind = 'cover' and upload_state = 'ready';

-- Set updated_at on UPDATE. The function is not an app-callable endpoint;
-- triggers continue to fire after client EXECUTE privilege is revoked.
create or replace function public.memora_set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.memora_set_updated_at()
  from public, anon, authenticated;

create trigger categories_set_updated_at
before update on public.categories
for each row
execute function public.memora_set_updated_at();

create trigger tags_set_updated_at
before update on public.tags
for each row
execute function public.memora_set_updated_at();

create trigger collections_set_updated_at
before update on public.collections
for each row
execute function public.memora_set_updated_at();

create trigger items_set_updated_at
before update on public.items
for each row
execute function public.memora_set_updated_at();

create trigger item_attachments_set_updated_at
before update on public.item_attachments
for each row
execute function public.memora_set_updated_at();

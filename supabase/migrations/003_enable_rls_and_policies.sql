-- MEMORA — Migration 003: row level security, privileges and ownership policies
-- Depends on migrations 001 and 002.

-- 001 already enabled RLS as an immediate hardening step. These statements
-- reassert the final state explicitly before policies and grants are added.
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.collections enable row level security;
alter table public.items enable row level security;
alter table public.item_tags enable row level security;
alter table public.collection_items enable row level security;
alter table public.item_attachments enable row level security;

-- Start from no table privileges for PUBLIC, anon or authenticated.
-- PUBLIC covers every role, so this removes any accidental default access.
revoke all privileges on table
  public.categories,
  public.tags,
  public.collections,
  public.items,
  public.item_tags,
  public.collection_items,
  public.item_attachments
from public, anon, authenticated;

-- Only signed-in users can use these tables. RLS decides which rows they see.
grant usage on schema public to authenticated;

grant select, insert, update, delete on table
  public.categories,
  public.tags,
  public.collections,
  public.items,
  public.item_tags,
  public.collection_items,
  public.item_attachments
to authenticated;

-- categories: four owner-only operations
create policy categories_select_own
on public.categories for select to authenticated
using ((select auth.uid()) = user_id);

create policy categories_insert_own
on public.categories for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy categories_update_own
on public.categories for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy categories_delete_own
on public.categories for delete to authenticated
using ((select auth.uid()) = user_id);

-- tags: four owner-only operations
create policy tags_select_own
on public.tags for select to authenticated
using ((select auth.uid()) = user_id);

create policy tags_insert_own
on public.tags for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy tags_update_own
on public.tags for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy tags_delete_own
on public.tags for delete to authenticated
using ((select auth.uid()) = user_id);

-- collections: four owner-only operations
create policy collections_select_own
on public.collections for select to authenticated
using ((select auth.uid()) = user_id);

create policy collections_insert_own
on public.collections for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy collections_update_own
on public.collections for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy collections_delete_own
on public.collections for delete to authenticated
using ((select auth.uid()) = user_id);

-- items: four owner-only operations
-- The composite category FK separately ensures a chosen category is owned
-- by the same user.
create policy items_select_own
on public.items for select to authenticated
using ((select auth.uid()) = user_id);

create policy items_insert_own
on public.items for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy items_update_own
on public.items for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy items_delete_own
on public.items for delete to authenticated
using ((select auth.uid()) = user_id);

-- item_tags: the composite FKs ensure both the item and tag belong to the
-- user_id. The policy itself still restricts every operation to the caller.
create policy item_tags_select_own
on public.item_tags for select to authenticated
using ((select auth.uid()) = user_id);

create policy item_tags_insert_own
on public.item_tags for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy item_tags_update_own
on public.item_tags for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy item_tags_delete_own
on public.item_tags for delete to authenticated
using ((select auth.uid()) = user_id);

-- collection_items: same composite-ownership protection as item_tags.
create policy collection_items_select_own
on public.collection_items for select to authenticated
using ((select auth.uid()) = user_id);

create policy collection_items_insert_own
on public.collection_items for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy collection_items_update_own
on public.collection_items for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy collection_items_delete_own
on public.collection_items for delete to authenticated
using ((select auth.uid()) = user_id);

-- item_attachments: owner-only metadata access. The composite item FK and
-- path/upload_state constraints protect the item relationship and lifecycle.
create policy item_attachments_select_own
on public.item_attachments for select to authenticated
using ((select auth.uid()) = user_id);

create policy item_attachments_insert_own
on public.item_attachments for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy item_attachments_update_own
on public.item_attachments for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy item_attachments_delete_own
on public.item_attachments for delete to authenticated
using ((select auth.uid()) = user_id);

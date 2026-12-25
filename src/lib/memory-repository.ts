import type { Database } from '@/types/database.types'
import { getSupabaseClient } from '@/lib/supabase'
import type { Collection, CollectionInput } from '@/types/collection'
import {
  isMemoryType,
  isWorkflowState,
  type Memory,
  type MemoryInput,
  type WorkflowState,
} from '@/types/memory'

type ItemRow = Database['public']['Tables']['items']['Row']
type CategoryRow = Database['public']['Tables']['categories']['Row']
type TagRow = Database['public']['Tables']['tags']['Row']
type ItemTagRow = Database['public']['Tables']['item_tags']['Row']
type CollectionRow = Database['public']['Tables']['collections']['Row']
type CollectionItemRow = Database['public']['Tables']['collection_items']['Row']
type AttachmentRow = Database['public']['Tables']['item_attachments']['Row']

export const MEMORY_MEDIA_BUCKET = 'memory-media'
export const MAX_COVER_BYTES = 8 * 1024 * 1024
export const SIGNED_URL_EXPIRES_IN_SECONDS = 60 * 60 * 24

const COVER_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'image/avif': 'avif',
}

const COVER_EXTENSION_MIMES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  heic: 'image/heic',
  heif: 'image/heif',
  avif: 'image/avif',
}

export const COVER_FILE_ACCEPT =
  '.jpg,.jpeg,.png,.webp,.gif,.heic,.heif,.avif,image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,image/avif'

export type LibrarySnapshot = {
  memories: Memory[]
  collections: Collection[]
  pendingCleanupCount: number
  coverWarning: string | null
}

type CoverFileInfo = {
  mimeType: string
  extension: string
}

function getErrorMessage(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = error.message
    return typeof message === 'string' ? message : null
  }

  return error instanceof Error ? error.message : null
}

function getErrorCode(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return typeof error.code === 'string' ? error.code : null
  }

  return null
}

function describeError(error: unknown, fallback: string): string {
  const code = getErrorCode(error)
  const message = getErrorMessage(error)?.toLowerCase() ?? ''

  if (code === '42501' || message.includes('row-level security')) {
    return 'You don’t have permission to do that with this account.'
  }

  if (code === 'PGRST301' || message.includes('jwt expired')) {
    return 'Your session has ended. Please sign in again.'
  }

  if (code === '23505') {
    return 'That already exists. Try a different name.'
  }

  if (code === '23503') {
    return 'A related item couldn’t be found. It may have been deleted.'
  }

  if (code === '23514') {
    return 'Some of the details aren’t valid. Check the fields and try again.'
  }

  if (
    message.includes('failed to fetch') ||
    message.includes('networkerror')
  ) {
    return 'We couldn’t reach Supabase. Check your connection and try again.'
  }

  return fallback
}

function getCoverFileInfo(file: File): CoverFileInfo | null {
  const declaredType = file.type.toLowerCase()
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  const mimeType = COVER_MIME_EXTENSIONS[declaredType]
    ? declaredType
    : COVER_EXTENSION_MIMES[extension]

  if (!mimeType) {
    return null
  }

  return {
    mimeType,
    extension: COVER_MIME_EXTENSIONS[mimeType],
  }
}

export function getCoverFileError(file: File): string | null {
  if (file.size === 0) {
    return 'That file is empty. Choose another image.'
  }

  if (file.size > MAX_COVER_BYTES) {
    return 'Choose an image smaller than 8 MB.'
  }

  if (!getCoverFileInfo(file)) {
    return 'Choose a JPEG, PNG, WebP, GIF, HEIC, HEIF, or AVIF image.'
  }

  return null
}

function isMissingStorageError(error: unknown): boolean {
  const status = error as { status?: number; statusCode?: number | string }
  const message = getErrorMessage(error)?.toLowerCase() ?? ''
  const code = status.status ?? status.statusCode

  return (
    code === 404 ||
    code === '404' ||
    message.includes('not found') ||
    message.includes('does not exist')
  )
}

function normalizeTags(tags: readonly string[]): string[] {
  const uniqueTags = new Map<string, string>()

  for (const rawTag of tags) {
    const tag = rawTag.trim()

    if (!tag) {
      continue
    }

    if (tag.length > 40) {
      throw new Error('Each tag must be 40 characters or fewer.')
    }

    uniqueTags.set(tag.toLocaleLowerCase(), tag)
  }

  return Array.from(uniqueTags.values())
}

function normalizeMemoryInput(input: MemoryInput): MemoryInput {
  const title = input.title.trim()
  const category = input.category.trim()
  const status = input.status?.trim() || null

  if (!title) {
    throw new Error('Add a title so this memory is easy to find.')
  }

  if (title.length > 120) {
    throw new Error('Keep the title to 120 characters or fewer.')
  }

  if (category.length > 40) {
    throw new Error('Keep the category to 40 characters or fewer.')
  }

  if (status && status.length > 40) {
    throw new Error('Keep the status to 40 characters or fewer.')
  }

  if (input.rating !== null && (input.rating < 0 || input.rating > 10)) {
    throw new Error('Rating must be between 0 and 10.')
  }

  return {
    ...input,
    title,
    description: input.description.trim(),
    category,
    tags: normalizeTags(input.tags),
    personalNotes: input.personalNotes.trim(),
    sourceUrl: input.sourceUrl?.trim() || null,
    status,
  }
}

function mapCollection(row: CollectionRow, itemIds: string[]): Collection {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    itemIds,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

async function getOrCreateCategoryId(
  userId: string,
  categoryName: string,
): Promise<string | null> {
  const name = categoryName.trim()

  if (!name) {
    return null
  }

  const client = getSupabaseClient()
  const { data: categories, error } = await client
    .from('categories')
    .select('id, name')
    .eq('user_id', userId)

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t check your categories. Please try again.'),
    )
  }

  const normalizedName = name.toLocaleLowerCase()
  const existing = (categories ?? []).find(
    (category) =>
      category.name.trim().toLocaleLowerCase() === normalizedName,
  )

  if (existing) {
    return existing.id
  }

  const { data: created, error: createError } = await client
    .from('categories')
    .insert({ user_id: userId, name })
    .select('id')
    .single()

  if (createError || !created) {
    throw new Error(
      describeError(
        createError,
        'We couldn’t save that category. Please try again.',
      ),
    )
  }

  return created.id
}

async function getOrCreateTagIds(
  userId: string,
  tagNames: readonly string[],
): Promise<string[]> {
  if (tagNames.length === 0) {
    return []
  }

  const client = getSupabaseClient()
  const { data: tags, error } = await client
    .from('tags')
    .select('id, name')
    .eq('user_id', userId)

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t check your tags. Please try again.'),
    )
  }

  const tagIdByNormalizedName = new Map(
    (tags ?? []).map((tag) => [tag.name.trim().toLocaleLowerCase(), tag.id]),
  )
  const tagIds: string[] = []

  for (const tagName of tagNames) {
    const normalizedName = tagName.toLocaleLowerCase()
    let tagId = tagIdByNormalizedName.get(normalizedName)

    if (!tagId) {
      const { data: created, error: createError } = await client
        .from('tags')
        .insert({ user_id: userId, name: tagName })
        .select('id')
        .single()

      if (createError || !created) {
        throw new Error(
          describeError(createError, 'We couldn’t save that tag. Please try again.'),
        )
      }

      tagId = created.id
      tagIdByNormalizedName.set(normalizedName, tagId)
    }

    tagIds.push(tagId)
  }

  return tagIds
}

async function replaceItemTags(
  userId: string,
  itemId: string,
  tagNames: readonly string[],
) {
  const client = getSupabaseClient()
  const { error: deleteError } = await client
    .from('item_tags')
    .delete()
    .eq('user_id', userId)
    .eq('item_id', itemId)

  if (deleteError) {
    throw new Error(
      describeError(deleteError, 'We couldn’t update this memory’s tags. Please try again.'),
    )
  }

  const tagIds = await getOrCreateTagIds(userId, tagNames)

  if (tagIds.length === 0) {
    return
  }

  const { error: insertError } = await client.from('item_tags').insert(
    tagIds.map((tagId) => ({
      user_id: userId,
      item_id: itemId,
      tag_id: tagId,
    })),
  )

  if (insertError) {
    throw new Error(
      describeError(insertError, 'We couldn’t save this memory’s tags. Please try again.'),
    )
  }
}

export async function fetchLibrarySnapshot(
  userId: string,
): Promise<LibrarySnapshot> {
  const client = getSupabaseClient()
  const [
    { data: itemRows, error: itemError },
    { data: categoryRows, error: categoryError },
    { data: tagRows, error: tagError },
    { data: itemTagRows, error: itemTagError },
    { data: collectionRows, error: collectionError },
    { data: collectionItemRows, error: collectionItemError },
    { data: attachmentRows, error: attachmentError },
  ] = await Promise.all([
    client
      .from('items')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    client.from('categories').select('*').eq('user_id', userId),
    client.from('tags').select('*').eq('user_id', userId),
    client.from('item_tags').select('*').eq('user_id', userId),
    client
      .from('collections')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true }),
    client.from('collection_items').select('*').eq('user_id', userId),
    client.from('item_attachments').select('*').eq('user_id', userId),
  ])

  const loadError =
    itemError ??
    categoryError ??
    tagError ??
    itemTagError ??
    collectionError ??
    collectionItemError ??
    attachmentError

  if (loadError) {
    throw new Error(
      describeError(loadError, 'We couldn’t load your library. Please try again.'),
    )
  }

  const items: ItemRow[] = itemRows ?? []
  const categories: CategoryRow[] = categoryRows ?? []
  const tags: TagRow[] = tagRows ?? []
  const itemTags: ItemTagRow[] = itemTagRows ?? []
  const collections: CollectionRow[] = collectionRows ?? []
  const collectionItems: CollectionItemRow[] = collectionItemRows ?? []
  const attachments: AttachmentRow[] = attachmentRows ?? []

  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  )
  const tagNames = new Map(tags.map((tag) => [tag.id, tag.name]))
  const tagsByItem = new Map<string, string[]>()

  for (const itemTag of itemTags) {
    const tagName = tagNames.get(itemTag.tag_id)

    if (!tagName) {
      continue
    }

    const current = tagsByItem.get(itemTag.item_id) ?? []
    current.push(tagName)
    tagsByItem.set(itemTag.item_id, current)
  }

  for (const names of tagsByItem.values()) {
    names.sort((first, second) => first.localeCompare(second))
  }

  const readyCovers = attachments.filter(
    (attachment) =>
      attachment.kind === 'cover' && attachment.upload_state === 'ready',
  )
  const coverByItem = new Map<string, AttachmentRow>()

  for (const cover of readyCovers) {
    if (!coverByItem.has(cover.item_id)) {
      coverByItem.set(cover.item_id, cover)
    }
  }

  const signedUrlsByPath = new Map<string, string>()
  let coverWarning: string | null = null

  if (readyCovers.length > 0) {
    const { data: signedUrls, error: signedUrlError } = await client.storage
      .from(MEMORY_MEDIA_BUCKET)
      .createSignedUrls(
        readyCovers.map((cover) => cover.object_path),
        SIGNED_URL_EXPIRES_IN_SECONDS,
      )

    if (signedUrlError) {
      coverWarning = 'Some cover images couldn’t be loaded. Refresh to try again.'
    } else {
      for (const signedUrl of signedUrls ?? []) {
        if (signedUrl.path && signedUrl.signedUrl && !signedUrl.error) {
          signedUrlsByPath.set(signedUrl.path, signedUrl.signedUrl)
        }
      }
    }
  }

  const memories: Memory[] = items.map((item) => {
    const cover = coverByItem.get(item.id)
    const itemType = isMemoryType(item.item_type) ? item.item_type : 'other'
    const workflowState = isWorkflowState(item.workflow_state)
      ? item.workflow_state
      : 'inbox'

    return {
      id: item.id,
      title: item.title,
      description: item.description,
      itemType,
      category: item.category_id
        ? (categoryNames.get(item.category_id) ?? '')
        : '',
      tags: tagsByItem.get(item.id) ?? [],
      personalNotes: item.personal_notes,
      sourceUrl: item.source_url,
      imageUrl: cover
        ? (signedUrlsByPath.get(cover.object_path) ?? null)
        : null,
      workflowState,
      status: item.status,
      rating: item.rating === null ? null : Number(item.rating),
      isFavorite: item.is_favorite,
      createdAt: item.created_at,
    }
  })

  const itemIdsByCollection = new Map<string, string[]>()

  for (const collectionItem of collectionItems) {
    const current = itemIdsByCollection.get(collectionItem.collection_id) ?? []
    current.push(collectionItem.item_id)
    itemIdsByCollection.set(collectionItem.collection_id, current)
  }

  return {
    memories,
    collections: collections.map((collection) =>
      mapCollection(collection, itemIdsByCollection.get(collection.id) ?? []),
    ),
    pendingCleanupCount: attachments.filter(
      (attachment) => attachment.upload_state === 'deleting',
    ).length,
    coverWarning,
  }
}

export async function createMemoryRecord(
  userId: string,
  input: MemoryInput,
): Promise<string> {
  const normalized = normalizeMemoryInput(input)
  const client = getSupabaseClient()
  const categoryId = await getOrCreateCategoryId(userId, normalized.category)

  const { data: created, error } = await client
    .from('items')
    .insert({
      user_id: userId,
      title: normalized.title,
      description: normalized.description,
      item_type: normalized.itemType,
      category_id: categoryId,
      personal_notes: normalized.personalNotes,
      source_url: normalized.sourceUrl,
      workflow_state: normalized.workflowState,
      status: normalized.status,
      rating: normalized.rating,
    })
    .select('id')
    .single()

  if (error || !created) {
    throw new Error(
      describeError(error, 'We couldn’t save this memory. Please try again.'),
    )
  }

  try {
    await replaceItemTags(userId, created.id, normalized.tags)
  } catch (error) {
    await client
      .from('items')
      .delete()
      .eq('id', created.id)
      .eq('user_id', userId)
    throw error
  }

  return created.id
}

export async function updateMemoryRecord(
  userId: string,
  memoryId: string,
  input: MemoryInput,
): Promise<void> {
  const normalized = normalizeMemoryInput(input)
  const client = getSupabaseClient()
  const categoryId = await getOrCreateCategoryId(userId, normalized.category)

  const { data: updated, error } = await client
    .from('items')
    .update({
      title: normalized.title,
      description: normalized.description,
      item_type: normalized.itemType,
      category_id: categoryId,
      personal_notes: normalized.personalNotes,
      source_url: normalized.sourceUrl,
      workflow_state: normalized.workflowState,
      status: normalized.status,
      rating: normalized.rating,
    })
    .eq('id', memoryId)
    .eq('user_id', userId)
    .select('id')
    .single()

  if (error || !updated) {
    throw new Error(
      describeError(error, 'We couldn’t update this memory. Please try again.'),
    )
  }

  await replaceItemTags(userId, memoryId, normalized.tags)
}

export async function updateFavoriteRecord(
  userId: string,
  memoryId: string,
  isFavorite: boolean,
): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client
    .from('items')
    .update({ is_favorite: isFavorite })
    .eq('id', memoryId)
    .eq('user_id', userId)
    .select('id')
    .single()

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t update your favourite. Please try again.'),
    )
  }
}

export async function updateWorkflowStateRecord(
  userId: string,
  memoryId: string,
  workflowState: WorkflowState,
): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client
    .from('items')
    .update({ workflow_state: workflowState })
    .eq('id', memoryId)
    .eq('user_id', userId)
    .select('id')
    .single()

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t move this memory. Please try again.'),
    )
  }
}

async function removeAttachmentFiles(
  userId: string,
  attachments: readonly AttachmentRow[],
): Promise<void> {
  if (attachments.length === 0) {
    return
  }

  const client = getSupabaseClient()
  const ids = attachments.map((attachment) => attachment.id)
  const paths = attachments.map((attachment) => attachment.object_path)

  const { error: markError } = await client
    .from('item_attachments')
    .update({ upload_state: 'deleting' })
    .in('id', ids)
    .eq('user_id', userId)

  if (markError) {
    throw new Error(
      describeError(markError, 'We couldn’t prepare that image for removal. Please try again.'),
    )
  }

  const { error: storageError } = await client.storage
    .from(MEMORY_MEDIA_BUCKET)
    .remove(paths)

  if (storageError && !isMissingStorageError(storageError)) {
    throw new Error(
      'We couldn’t remove the saved image. Please try again. The image cleanup will stay pending until it succeeds.',
    )
  }

  const { error: deleteError } = await client
    .from('item_attachments')
    .delete()
    .in('id', ids)
    .eq('user_id', userId)

  if (deleteError) {
    throw new Error(
      describeError(deleteError, 'We couldn’t finish removing that image. Please try again.'),
    )
  }
}

async function getAttachmentsForItem(
  userId: string,
  itemId: string,
): Promise<AttachmentRow[]> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('item_attachments')
    .select('*')
    .eq('user_id', userId)
    .eq('item_id', itemId)

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t check this memory’s images. Please try again.'),
    )
  }

  return data ?? []
}

async function uploadCoverRecord(
  userId: string,
  memoryId: string,
  file: File,
): Promise<void> {
  const validationError = getCoverFileError(file)

  if (validationError) {
    throw new Error(validationError)
  }

  const fileInfo = getCoverFileInfo(file)

  if (!fileInfo) {
    throw new Error('That image type is not supported.')
  }

  const client = getSupabaseClient()
  const objectPath = `${userId}/${memoryId}/${crypto.randomUUID()}.${fileInfo.extension}`
  const originalFileName = file.name.trim().slice(0, 255) || null

  const { data: attachment, error: insertError } = await client
    .from('item_attachments')
    .insert({
      user_id: userId,
      item_id: memoryId,
      bucket: MEMORY_MEDIA_BUCKET,
      object_path: objectPath,
      kind: 'cover',
      upload_state: 'pending',
      mime_type: fileInfo.mimeType,
      byte_size: file.size,
      original_file_name: originalFileName,
    })
    .select('id')
    .single()

  if (insertError || !attachment) {
    throw new Error(
      describeError(insertError, 'We couldn’t prepare your cover image. Please try again.'),
    )
  }

  let uploaded = false

  try {
    const { error: uploadError } = await client.storage
      .from(MEMORY_MEDIA_BUCKET)
      .upload(objectPath, file, {
        contentType: fileInfo.mimeType,
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadError) {
      throw new Error(
        describeError(uploadError, 'We couldn’t upload that cover image. Please try again.'),
      )
    }

    uploaded = true

    const { error: readyError } = await client
      .from('item_attachments')
      .update({ upload_state: 'ready' })
      .eq('id', attachment.id)
      .eq('user_id', userId)
      .select('id')
      .single()

    if (readyError) {
      throw new Error(
        describeError(readyError, 'We couldn’t finish saving that cover image. Please try again.'),
      )
    }
  } catch (error) {
    await client
      .from('item_attachments')
      .update({ upload_state: 'deleting' })
      .eq('id', attachment.id)
      .eq('user_id', userId)

    try {
      if (uploaded) {
        const { error: removeError } = await client.storage
          .from(MEMORY_MEDIA_BUCKET)
          .remove([objectPath])

        if (removeError && !isMissingStorageError(removeError)) {
          throw removeError
        }
      }

      await client
        .from('item_attachments')
        .delete()
        .eq('id', attachment.id)
        .eq('user_id', userId)
    } catch {
      // The attachment stays in `deleting`, so the app can retry safely.
    }

    if (error instanceof Error) {
      throw error
    }

    throw new Error('We couldn’t upload that cover image. Please try again.', {
      cause: error,
    })
  }
}

export async function addCoverRecord(
  userId: string,
  memoryId: string,
  file: File,
): Promise<void> {
  await uploadCoverRecord(userId, memoryId, file)
}

export async function removeCoverRecord(
  userId: string,
  memoryId: string,
): Promise<void> {
  const attachments = await getAttachmentsForItem(userId, memoryId)
  const covers = attachments.filter((attachment) => attachment.kind === 'cover')
  await removeAttachmentFiles(userId, covers)
}

export async function replaceCoverRecord(
  userId: string,
  memoryId: string,
  file: File,
): Promise<void> {
  const attachments = await getAttachmentsForItem(userId, memoryId)
  const covers = attachments.filter((attachment) => attachment.kind === 'cover')
  await removeAttachmentFiles(userId, covers)
  await uploadCoverRecord(userId, memoryId, file)
}

export async function retryAttachmentCleanupRecord(
  userId: string,
): Promise<void> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('item_attachments')
    .select('*')
    .eq('user_id', userId)
    .eq('upload_state', 'deleting')

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t check pending image cleanups. Please try again.'),
    )
  }

  if (!data || data.length === 0) {
    return
  }

  await removeAttachmentFiles(userId, data)
}

export async function deleteMemoryRecord(
  userId: string,
  memoryId: string,
): Promise<void> {
  const attachments = await getAttachmentsForItem(userId, memoryId)
  await removeAttachmentFiles(userId, attachments)

  const client = getSupabaseClient()
  const { error } = await client
    .from('items')
    .delete()
    .eq('id', memoryId)
    .eq('user_id', userId)

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t delete this memory. Please try again.'),
    )
  }
}

export async function createCollectionRecord(
  userId: string,
  input: CollectionInput,
): Promise<Collection> {
  const name = input.name.trim()
  const description = input.description.trim()

  if (!name) {
    throw new Error('Give this collection a name.')
  }

  if (name.length > 80) {
    throw new Error('Keep the collection name to 80 characters or fewer.')
  }

  const client = getSupabaseClient()
  const { data, error } = await client
    .from('collections')
    .insert({ user_id: userId, name, description })
    .select('*')
    .single()

  if (error || !data) {
    throw new Error(
      describeError(error, 'We couldn’t create that collection. Please try again.'),
    )
  }

  return mapCollection(data, [])
}

export async function updateCollectionRecord(
  userId: string,
  collectionId: string,
  input: CollectionInput,
): Promise<void> {
  const name = input.name.trim()
  const description = input.description.trim()

  if (!name) {
    throw new Error('Give this collection a name.')
  }

  if (name.length > 80) {
    throw new Error('Keep the collection name to 80 characters or fewer.')
  }

  const client = getSupabaseClient()
  const { error } = await client
    .from('collections')
    .update({ name, description })
    .eq('id', collectionId)
    .eq('user_id', userId)
    .select('id')
    .single()

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t update that collection. Please try again.'),
    )
  }
}

export async function deleteCollectionRecord(
  userId: string,
  collectionId: string,
): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client
    .from('collections')
    .delete()
    .eq('id', collectionId)
    .eq('user_id', userId)

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t delete that collection. Please try again.'),
    )
  }
}

export async function addMemoryToCollectionRecord(
  userId: string,
  collectionId: string,
  memoryId: string,
): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('collection_items').insert({
    user_id: userId,
    collection_id: collectionId,
    item_id: memoryId,
  })

  if (error && error.code !== '23505') {
    throw new Error(
      describeError(error, 'We couldn’t add that memory to the collection. Please try again.'),
    )
  }
}

export async function removeMemoryFromCollectionRecord(
  userId: string,
  collectionId: string,
  memoryId: string,
): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client
    .from('collection_items')
    .delete()
    .eq('user_id', userId)
    .eq('collection_id', collectionId)
    .eq('item_id', memoryId)

  if (error) {
    throw new Error(
      describeError(error, 'We couldn’t remove that memory from the collection. Please try again.'),
    )
  }
}

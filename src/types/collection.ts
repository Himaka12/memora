export type Collection = {
  id: string
  name: string
  description: string
  itemIds: string[]
  createdAt: string
  updatedAt: string
}

export type CollectionInput = {
  name: string
  description: string
}

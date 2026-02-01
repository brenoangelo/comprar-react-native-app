import AsyncStorage from "@react-native-async-storage/async-storage";

import { FilterStatus } from '@/types/FilterStatus'

const ITEMS_STORAGE_KEY = '@comprar:items'

export type ItemStorage = {
  id: string
  description: string
  status: FilterStatus
}

async function get(): Promise<ItemStorage[]> {
  try {
    const storage = await AsyncStorage.getItem(ITEMS_STORAGE_KEY)

    return storage ? JSON.parse(storage) : []
  } catch (error) {
    throw new Error('GET_ITEMS: ' + error)
  }
}

async function getByStatus(status: FilterStatus): Promise<ItemStorage[]> {
  const items = await get()
  return items.filter(item => item.status === status)
}

async function save(items: ItemStorage[]): Promise<void> {
  try {
    await AsyncStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items))
  } catch (error) {
    throw new Error('ITEMS_SAVE: ' + error)
  }
}

async function add(newItem: ItemStorage): Promise<ItemStorage[]> {
  const items = await get()
  const updatedItems = [...items, newItem]
  await save(updatedItems)

  return updatedItems
}

async function toggleStatus(id: string): Promise<void> {
  const items = await get()
  const itemIdx = items.findIndex(item => item.id === id)

  items.splice(itemIdx, 1, {
    ...items[itemIdx],
    status:
      items[itemIdx].status === FilterStatus.PENDING
        ? FilterStatus.DONE
        : FilterStatus.PENDING
  })
  await save(items)
}

async function remove(id: string): Promise<ItemStorage[]> {
  const items = await get()
  const updatedItems = items.filter(item => item.id !== id)
  await save(updatedItems)

  return updatedItems
}

async function clear(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ITEMS_STORAGE_KEY)
  } catch (error) {
    throw new Error("ITEMS_CLEAR: " + error)
  }
}

export const itemsStorage = {
  get,
  getByStatus,
  add,
  toggleStatus,
  remove,
  clear
}
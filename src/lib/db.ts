import Dexie, { type EntityTable } from 'dexie'
import { app } from '../../app.config'

// one change that is waiting to be uploaded
export type OutboxItem = {
  id: string // made on the device, so a retry cannot create a duplicate
  type: string // picks the upload handler
  userId: string | null // who made it
  label: string // shown in the sync list
  payload: unknown // may contain File objects
  createdAt: number
  error?: string
}

export const db = new Dexie(app.dbName) as Dexie & {
  outbox: EntityTable<OutboxItem, 'id'>
}

// To change the tables later, add version(2), version(3)... and keep the old lines
db.version(1).stores({ outbox: 'id, createdAt' })

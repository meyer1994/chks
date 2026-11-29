import type { Logger } from 'drizzle-orm'
import type { DrizzleD1Database } from 'drizzle-orm/d1/driver'
import { drizzle } from 'drizzle-orm/d1/driver'
import type * as schema from '../db/schema'
import type { Env } from './env'

export type Database = DrizzleD1Database<typeof schema>

export const serverDrizzle = (env: Env): Database => {
  const logger: Logger = {
    logQuery: (query, params) => {
      if (!import.meta.env.DEV) return
      console.debug('[server.drizzle] query', { query, params })
    },
  }

  return drizzle<typeof schema>(env.DB, { logger })
}

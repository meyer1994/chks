import { initTRPC } from '@trpc/server'
import type { H3Event } from 'h3'
import { serverDrizzle } from './drizzle'

export type TRPCContext = {
  event: H3Event
  db: ReturnType<typeof serverDrizzle>
}

export const createTRPCContext = async (event: H3Event): Promise<TRPCContext> => {
  const db = serverDrizzle(event)
  return { event, db }
}

const t = initTRPC.context<TRPCContext>().create()

export const createTRPCRouter = t.router
export const createCallerFactory = t.createCallerFactory
export const baseProcedure = t.procedure

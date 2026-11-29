import { initTRPC } from '@trpc/server'
import type { H3Event } from 'nitro/h3'
import { serverDrizzle } from './drizzle'

export type TRPCContext = {
  event: H3Event
  db: ReturnType<typeof serverDrizzle>
}

export const createTRPCContext = async (event: H3Event): Promise<TRPCContext> => {
  const db = serverDrizzle(event)
  return { event, db }
}

// The ping gives idle SSE streams a pending timer. Without it workerd
// cancels them as "hung".
const t = initTRPC.context<TRPCContext>().create({
  sse: { ping: { enabled: true, intervalMs: 2_000 } },
})

export const createTRPCRouter = t.router
export const createCallerFactory = t.createCallerFactory
export const baseProcedure = t.procedure

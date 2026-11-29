import { initTRPC } from '@trpc/server'
import type { Env } from './env'
import { serverDrizzle } from './drizzle'

export type TRPCContext = {
  db: ReturnType<typeof serverDrizzle>
}

// Takes the bindings, not an H3Event, so the HTTP and WebSocket handlers can
// both build it
export const createTRPCContext = async (env: Env): Promise<TRPCContext> => {
  const db = serverDrizzle(env)
  return { db }
}

// The ping gives idle SSE streams a pending timer. Without it workerd
// cancels them as "hung".
const t = initTRPC.context<TRPCContext>().create({
  sse: { ping: { enabled: true, intervalMs: 2_000 } },
})

export const createTRPCRouter = t.router
export const createCallerFactory = t.createCallerFactory
export const baseProcedure = t.procedure

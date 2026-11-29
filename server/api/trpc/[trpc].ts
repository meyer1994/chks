import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { defineHandler } from 'nitro'
import { useEnv } from '../../lib/env'
import { createTRPCContext } from '../../lib/trpc'
import { appRouter } from '../../trpc'

export default defineHandler(event => fetchRequestHandler({
  router: appRouter,
  endpoint: '/api/trpc',
  req: event.req,
  createContext: () => createTRPCContext(useEnv(event)),
}))

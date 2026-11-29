import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { defineHandler } from 'nitro'
import { createTRPCContext } from '../../lib/trpc'
import { appRouter } from '../../trpc'

export default defineHandler(event => fetchRequestHandler({
  router: appRouter,
  endpoint: '/api/trpc',
  req: event.req,
  createContext: () => createTRPCContext(event),
}))

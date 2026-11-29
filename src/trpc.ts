import { createTRPCClient, createWSClient, loggerLink, wsLink } from '@trpc/client'
import type { AppRouter } from '../server/trpc'

// Everything goes over one socket to the Durable Object, so a `set` from any
// client reaches every `changes` subscriber
const wsClient = createWSClient({
  url: `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/ws/trpc`,
  keepAlive: { enabled: true },
})

export const trpc = createTRPCClient<AppRouter>({
  links: [
    ...(import.meta.env.DEV ? [loggerLink()] : []),
    wsLink({ client: wsClient }),
  ],
})

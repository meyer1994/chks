import { createTRPCClient, httpBatchLink, httpSubscriptionLink, splitLink } from '@trpc/client'
import { loggerLink } from '@trpc/client/links/loggerLink'
import type { AppRouter } from '~~/server/trpc'

export default defineNuxtPlugin(() => {
  const url = useRequestURL()
  const endpoint = `${url.origin}/api/trpc`

  const links = []
  if (import.meta.dev && !import.meta.server) links.push(loggerLink())

  links.push(
    splitLink({
      // subscriptions go over SSE
      condition: op => op.type === 'subscription',
      true: httpSubscriptionLink({ url: endpoint }),
      false: httpBatchLink({ url: endpoint }),
    }),
  )

  const trpc = createTRPCClient<AppRouter>({ links })
  return { provide: { trpc } }
})

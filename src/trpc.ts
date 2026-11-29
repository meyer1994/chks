import { createTRPCClient, httpBatchLink, httpSubscriptionLink, loggerLink, splitLink } from '@trpc/client'
import type { AppRouter } from '../server/trpc'

const url = '/api/trpc'

export const trpc = createTRPCClient<AppRouter>({
  links: [
    ...(import.meta.env.DEV ? [loggerLink()] : []),
    splitLink({
      // subscriptions go over SSE
      condition: op => op.type === 'subscription',
      true: httpSubscriptionLink({ url }),
      false: httpBatchLink({ url }),
    }),
  ],
})

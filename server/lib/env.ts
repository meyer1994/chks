import type { D1Database, DurableObjectNamespace } from '@cloudflare/workers-types'
import type { H3Event } from 'nitro/h3'

// Bindings declared in wrangler.jsonc
export type Env = {
  DB: D1Database
  $DurableObject: DurableObjectNamespace
}

export const useEnv = (event: H3Event) => event.req.runtime?.cloudflare?.env as Env

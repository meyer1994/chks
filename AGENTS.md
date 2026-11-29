# chks Agent Guide

One million checkboxes shared live between everyone connected. Nuxt 4 + tRPC on
Cloudflare Workers with D1 (SQLite) and a Durable Object.

## Stack

- **Frontend**: Vue 3, Nuxt 4, Nuxt UI, VueUse
- **Backend**: tRPC, Drizzle ORM, H3
- **DB**: Cloudflare D1 (SQLite)
- **Realtime**: Durable Object (`$DurableObject`, via Nitro `cloudflare_durable` preset)
- **Package Manager**: pnpm

## Structure

```
├── app/
│   ├── app.vue               # the whole UI
│   └── plugins/trpc.ts       # tRPC client ($trpc)
├── server/
│   ├── api/trpc/[trpc].ts    # tRPC endpoint
│   ├── db/                   # schema.ts, migrations/
│   ├── lib/                  # boxes.ts, drizzle.ts, trpc.ts
│   └── trpc/index.ts         # appRouter
├── shared/                   # wrangler.d.ts, env.d.ts, utils/
├── drizzle.config.ts
└── wrangler.jsonc            # D1 + Durable Object bindings
```

## tRPC procedures

```text
all               query         public  state of every checkbox
set               mutation      public  input [n, state]
changes           subscription  public  events of [n, state] (SSE)
```

## Commands

```bash
pnpm install
pnpm db:migrate -- --local       # apply migrations to local D1
pnpm dev                         # localhost:3000
pnpm build
pnpm preview
pnpm typecheck
pnpm lint
pnpm lint:fix
pnpm db:generate                 # drizzle migration
pnpm cf:types                    # regenerate shared/wrangler.d.ts after editing wrangler.jsonc
pnpm cf:deploy                   # build first
```

## Database (Drizzle)

Access the DB via `ctx.db` in tRPC procedures. Tables live in `server/db/schema.ts`.

## tRPC (Backend)

Procedures live in `server/trpc/index.ts`. Context is built in `server/lib/trpc.ts`
(`ctx.event`, `ctx.db`).

- Always validate input with Zod
- Skip try/catch — keep routes simple
- Throw `TRPCError` for not-found / auth / internal errors

## tRPC (Frontend)

```typescript
const { $trpc } = useNuxtApp()
```

Wrap queries and mutations in `useAsyncData`. Subscriptions are long-lived
streams, so they are the exception.

## Durable Object

Nitro's `cloudflare_durable` preset exports a `$DurableObject` class from the
worker entry. It is bound in `wrangler.jsonc` as `$DurableObject` (single
instance, SQLite-backed). Runtime hooks: `cloudflare:durable:init`,
`cloudflare:durable:alarm`.

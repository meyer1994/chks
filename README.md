# chks

One million checkboxes, shared live between everyone connected.

Nuxt 4 + tRPC on Cloudflare Workers (D1 + Durable Objects).

## Page

```text
/                 1M checkboxes
```

## tRPC procedures

```text
all               query         state of every checkbox
set               mutation      [n, state]
changes           subscription  events of [n, state]
```

## Development

```bash
pnpm install
pnpm db:migrate -- --local
pnpm dev              # localhost:3000
pnpm lint
pnpm typecheck
pnpm build
pnpm cf:deploy
```

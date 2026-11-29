import type { inferRouterInputs, inferRouterOutputs } from '@trpc/server'
import { asc } from 'drizzle-orm'
import { EventEmitter, on } from 'node:events'
import z from 'zod'
import { BOX_COUNT } from '../../shared/utils/boxes'
import { TChecks } from '../db/schema'
import { baseProcedure, createTRPCRouter } from '../lib/trpc'

export type BoxChange = [n: number, state: number]

const emitter = new EventEmitter()

export const appRouter = createTRPCRouter({
  // [n, state] for every checkbox that has a row; missing ones are unchecked
  all: baseProcedure
    .query(async ({ ctx }) => {
      const rows = await ctx.db
        .select({ n: TChecks.n, value: TChecks.value })
        .from(TChecks)
        .orderBy(asc(TChecks.n))
      return rows.map(({ n, value }): BoxChange => [n, value])
    }),

  // [n, state]
  set: baseProcedure
    .input(z.tuple([
      z.number().int().min(0).max(BOX_COUNT - 1),
      z.union([z.literal(0), z.literal(1)]),
    ]))
    .mutation(async ({ ctx, input }) => {
      const [n, value] = input
      // upsert: id and n are both the checkbox index
      await ctx.db
        .insert(TChecks)
        .values({ id: n, n, value })
        .onConflictDoUpdate({ target: TChecks.id, set: { value } })
      emitter.emit('change', input)
    }),

  // every event is [n, state]
  changes: baseProcedure
    .subscription(async function* ({ signal }) {
      const events = on(emitter, 'change', { signal })
      for await (const [change] of events) yield change as BoxChange
    }),
})

export type AppRouter = typeof appRouter
export type AppRouterInputs = inferRouterInputs<AppRouter>
export type AppRouterOutputs = inferRouterOutputs<AppRouter>

import type { inferRouterInputs, inferRouterOutputs } from '@trpc/server'
import { EventEmitter, on } from 'node:events'
import z from 'zod'
import { BOX_COUNT } from '../../shared/utils/boxes'
import { getAll, setBox, type BoxChange } from '../lib/boxes'
import { baseProcedure, createTRPCRouter } from '../lib/trpc'

const emitter = new EventEmitter()

export const appRouter = createTRPCRouter({
  // state of every checkbox: array of 0s and 1s
  all: baseProcedure
    .query(() => getAll()),

  // [n, state]
  set: baseProcedure
    .input(z.tuple([
      z.number().int().min(0).max(BOX_COUNT - 1),
      z.union([z.literal(0), z.literal(1)]),
    ]))
    .mutation(({ input }) => {
      setBox(input)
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

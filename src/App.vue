<script setup lang="ts">
import { useMousePressed } from '@vueuse/core'
import { onMounted, onUnmounted, reactive, useTemplateRef } from 'vue'
import type { AppRouterOutputs } from '../server/trpc'
import { trpc } from './trpc'

const cells = reactive<AppRouterOutputs['all']>([])

let subscription: { unsubscribe: () => void } | undefined

onMounted(async () => {
  cells.push(...await trpc.all.query())
  subscription = trpc.changes.subscribe(undefined, {
    onData: ([n, state]) => cells[n] = [n, state],
    onError: error => console.error(error),
  })
})

onUnmounted(() => subscription?.unsubscribe())

const toggle = (n: number, e: Event) => {
  const checked = (e.target as HTMLInputElement).checked
  trpc.set.mutate([n, checked ? 1 : 0])
}

// Drag with the mouse pressed to check every checkbox the pointer goes over.
const grid = useTemplateRef<HTMLElement>('grid')
let origin: number | null = null // cell where the drag started

const check = (n: number) => {
  if (!cells[n] || cells[n][1] === 1) return
  cells[n] = [n, 1] // optimistic, so re-entering the cell doesn't send again
  trpc.set.mutate([n, 1])
}

const cellOf = (e: Event) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-n]')
  return el ? Number(el.dataset.n) : null
}

const { pressed } = useMousePressed({
  target: grid,
  touch: false,
  drag: false,
  onPressed: e => origin = cellOf(e),
  onReleased: () => origin = null,
})

const onMouseOver = (e: MouseEvent) => {
  if (!pressed.value || e.buttons !== 1) return
  const n = cellOf(e)
  if (n === null || n === origin) return
  // a drag that leaves the first cell never fires its click, so check it here
  if (origin !== null) check(origin)
  origin = null
  check(n)
}
</script>

<template>
  <div
    ref="grid"
    class="flex select-none flex-wrap gap-1 p-4"
    @mouseover="onMouseOver"
  >
    <input
      v-for="([n, state]) in cells"
      :key="n"
      type="checkbox"
      :data-n="n"
      :checked="state === 1"
      @change="toggle(n, $event)"
    >
  </div>
</template>

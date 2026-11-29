<script setup lang="ts">
import { useElementSize, useMousePressed, useVirtualList } from '@vueuse/core'
import { computed, onMounted, onUnmounted, ref, shallowRef, triggerRef } from 'vue'
import { BOX_COUNT } from '../shared/utils/boxes'
import { trpc } from './trpc'

const CELL = 24 // px, width and height of each checkbox cell

// One byte per checkbox (0 or 1). Shallow, so Vue doesn't track 100k entries.
const cells = shallowRef(new Uint8Array(BOX_COUNT))

const setCell = (n: number, state: number) => {
  if (cells.value[n] === state) return
  cells.value[n] = state
  triggerRef(cells)
}

let subscription: { unsubscribe: () => void } | undefined

onMounted(async () => {
  const all = await trpc.all.query()
  const next = new Uint8Array(BOX_COUNT)
  for (const [n, state] of all) next[n] = state
  cells.value = next
  subscription = trpc.changes.subscribe(undefined, {
    onData: ([n, state]) => setCell(n, state),
    onError: error => console.error(error),
  })
})

onUnmounted(() => subscription?.unsubscribe())

const toggle = (n: number, e: Event) => {
  const checked = (e.target as HTMLInputElement).checked
  trpc.set.mutate([n, checked ? 1 : 0])
}

// Only the visible rows are rendered. Columns follow the container width.
const scroller = ref<HTMLElement | null>(null)
const { width } = useElementSize(scroller)
const cols = computed(() => Math.max(1, Math.floor(width.value / CELL)))
const rows = computed(() => Array.from({ length: Math.ceil(BOX_COUNT / cols.value) }, (_, i) => i))
const { list, containerProps, wrapperProps } = useVirtualList(rows, { itemHeight: CELL, overscan: 10 })

const rowCells = (row: number) => {
  const start = row * cols.value
  const end = Math.min(start + cols.value, BOX_COUNT)
  return Array.from({ length: end - start }, (_, i) => start + i)
}

// Drag with the mouse pressed to check every checkbox the pointer goes over.
let origin: number | null = null // cell where the drag started

const check = (n: number) => {
  if (cells.value[n] === 1) return
  setCell(n, 1) // optimistic, so re-entering the cell doesn't send again
  trpc.set.mutate([n, 1])
}

const cellOf = (e: Event) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-n]')
  return el ? Number(el.dataset.n) : null
}

const { pressed } = useMousePressed({
  target: scroller,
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
    :ref="(el) => { scroller = el as HTMLElement; containerProps.ref.value = el as HTMLElement }"
    class="h-screen select-none overflow-auto p-4"
    @scroll="containerProps.onScroll"
    @mouseover="onMouseOver"
  >
    <div :style="wrapperProps.style">
      <div
        v-for="{ data: row } in list"
        :key="row"
        class="flex"
        :style="{ height: `${CELL}px` }"
      >
        <label
          v-for="n in rowCells(row)"
          :key="n"
          :data-n="n"
          class="flex shrink-0 items-center justify-center"
          :style="{ width: `${CELL}px` }"
        >
          <input
            type="checkbox"
            :checked="cells[n] === 1"
            @change="toggle(n, $event)"
          >
        </label>
      </div>
    </div>
  </div>
</template>

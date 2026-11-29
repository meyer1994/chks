<script setup lang="ts">
useHead({ title: 'Checkboxes' })
const { $trpc } = useNuxtApp()

const { data: cells } = await useAsyncData(
  'cells',
  () => $trpc.all.query(),
  { default: () => [] },
)

const setCell = (n: number, state: number) => {
  if (!cells.value) return
  if (!cells.value[n]) return
  cells.value[n][1] = state
}

const subscription = $trpc.changes.subscribe(
  undefined,
  {
    onData: ([n, state]) => setCell(n, state),
    onError: error => console.error(error),
  },
)
onUnmounted(() => subscription.unsubscribe())
</script>

<template>
  <UApp>
    <div class="grid">
      <UCheckbox
        v-for="([n, state]) in cells"
        :key="n"
        :model-value="Boolean(state)"
        @update:model-value="setCell(n, $event ? 1 : 0)"
      />
    </div>
  </UApp>
</template>

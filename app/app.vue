<script setup lang="ts">
useHead({ title: 'Checkboxes' })
const { $trpc } = useNuxtApp()

const start = await $trpc.all.query()
const cells = reactive(start)

const subscription = $trpc.changes.subscribe(
  undefined,
  {
    onData: ([n, state]) => cells[n] = [n, state],
    onError: error => console.error(error),
  },
)

onUnmounted(() => subscription.unsubscribe())
</script>

<template>
  <UApp>
    <div class="flex flex-wrap gap-1">
      <UCheckbox
        v-for="([n, state]) in cells"
        :key="n"
        :model-value="state === 1"
        @update:model-value="val => {
          if (val === 'indeterminate') return
          $trpc.set.mutate([n, val ? 1 : 0])
        }"
      />
    </div>
  </UApp>
</template>

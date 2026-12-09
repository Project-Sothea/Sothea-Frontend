<template>
  <th
    scope="col"
    class="py-5 text-sm font-medium text-left text-gray-800 uppercase border-b border-gray-200"
    style="background: rgba(63, 81, 181, 0.3)"
    :aria-sort="active ? (ascending ? 'ascending' : 'descending') : 'none'"
  >
    <button
      type="button"
      class="inline-flex items-center text-left uppercase"
      @click="$emit('sort')"
    >
      <slot />
      <span
        aria-hidden="true"
        class="ml-1 inline-block text-[10px] leading-none w-3 text-center"
        :class="{ 'text-gray-500 opacity-60': !active }"
        >{{ active && !ascending ? '▼' : '▲' }}</span
      >
    </button>
  </th>
</template>

<script setup lang="ts">
defineProps<{ active: boolean; ascending: boolean }>()
defineEmits<{ (e: 'sort'): void }>()
</script>

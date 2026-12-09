<template>
  <div class="flex flex-col gap-3 py-5 lg:flex-row lg:justify-between lg:items-center">
    <div class="relative min-w-0 flex-grow flex flex-col gap-2 sm:flex-row">
      <div class="min-w-0">
        <input
          type="text"
          v-model="localSearch"
          @input="emitSearch"
          @keyup.enter="emitSearch"
          class="rounded-lg border-transparent appearance-none w-full sm:w-[26rem] max-w-full bg-gray-300 border border-gray-300 py-3 px-5 text-gray-700 placeholder-gray-400 shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
          placeholder="Search by Queue No/ID/Name/Khmer Name/Drug Allergies"
        />
      </div>
      <div class="shrink-0">
        <DatePicker
          v-model="localDate"
          :max-date="maxDate"
          label="Queue date"
          @update:model-value="emitDateChange"
          class="w-full sm:w-48 [--dp-background-color:theme('colors.gray.300')] [--dp-input-padding:12px_12px_12px_35px]"
        />
      </div>
    </div>
    <div class="flex shrink-0 items-center space-x-3">
      <p class="text-base">{{ queueCount }} in queue</p>
      <p style="font-size: medium" class="cursor-pointer hover:text-gray-500" @click="$emit('refresh')">
        Refresh List &#x21bb;
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import DatePicker from '@shared/ui/DatePicker.vue'
import { ref, watch, toRefs } from 'vue'

const props = defineProps<{ search?: string; date?: string; maxDate: string; queueCount: number }>()
const emit = defineEmits<{
  (e: 'search', value: string): void
  (e: 'date-change', value: string): void
  (e: 'refresh'): void
}>()

const { search, date } = toRefs(props)
const localSearch = ref(search?.value || '')
const localDate = ref(date?.value || '')

watch(search, (v) => {
  if (v !== undefined && v !== localSearch.value) localSearch.value = v
})
watch(date, (v) => {
  if (v !== undefined && v !== localDate.value) localDate.value = v
})

function emitSearch() {
  emit('search', localSearch.value)
}
function emitDateChange() {
  emit('date-change', localDate.value)
}
</script>

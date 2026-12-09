<template>
  <VueDatePicker
    v-model="date"
    :disabled="disabled"
    :max-date="maxDate ? parse(maxDate, 'yyyy-MM-dd', new Date()) : undefined"
    :time-config="{ enableTimePicker: false }"
    :formats="{ input: 'dd/MM/yyyy' }"
    :text-input="{ format: parseInput, enterSubmit: true, tabSubmit: true, openMenu: 'open' }"
    :input-attrs="{ id, clearable, inputmode: 'text', required, state: invalid ? false : undefined }"
    :aria-labels="{ input: label, calendarIcon: `Choose ${label.toLowerCase()}` }"
    auto-apply
    teleport
    placeholder="DD/MM/YYYY"
    class="date-picker"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { VueDatePicker } from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'
import { format, isValid, parse } from 'date-fns'

const props = withDefaults(defineProps<{
  modelValue: string | null
  disabled?: boolean
  maxDate?: string
  clearable?: boolean
  required?: boolean
  invalid?: boolean
  id?: string
  label: string
}>(), { clearable: true })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

// Keep calendar days as YYYY-MM-DD strings for existing forms and API payloads.
const date = computed<Date | null>({
  get() {
    if (!props.modelValue) return null
    const value = parse(props.modelValue.slice(0, 10), 'yyyy-MM-dd', new Date())
    return isValid(value) ? value : null
  },
  set(value) {
    emit('update:modelValue', value && isValid(value) ? format(value, 'yyyy-MM-dd') : '')
  }
})

function parseInput(value: string): Date | null {
  if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(value)) return null
  const parsed = parse(value, 'd/M/yyyy', new Date())
  return isValid(parsed) ? parsed : null
}
</script>

<style scoped>
.date-picker {
  --dp-font-family: inherit;
  --dp-border-radius: 6px;
  --dp-primary-color: #3f51b5;
  --dp-input-padding: 6px 12px 6px 35px;
  --dp-disabled-color: #e5e7eb;
  --dp-icon-color: #000000;
}

.date-picker :deep(.dp--input) {
  min-height: 38px;
}
</style>

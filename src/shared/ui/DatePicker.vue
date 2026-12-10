<template>
  <div>
    <VueDatePicker
      ref="picker"
      v-model="date"
      :disabled="disabled"
      :max-date="maxDate ? parse(maxDate, 'yyyy-MM-dd', new Date()) : undefined"
      :time-config="{ enableTimePicker: false }"
      :formats="{ input: 'dd/MM/yyyy' }"
      :text-input="{ format: parseInput, enterSubmit: true, tabSubmit: true, openMenu: 'open' }"
      :input-attrs="{
        id,
        clearable,
        inputmode: 'text',
        required,
        state: invalid ? false : undefined
      }"
      :aria-labels="{ input: label, calendarIcon: `Choose ${label.toLowerCase()}` }"
      auto-apply
      :teleport="teleport"
      :floating="{ arrow: false }"
      placeholder="DD/MM/YYYY"
      :ui="{ menu: mode === 'years' ? 'date-picker-years-menu' : '' }"
      class="date-picker"
      @open="setMode('calendar')"
      @text-input="emit('text-input', $event)"
    >
      <template #menu-header>
        <div :class="['min-w-[260px] p-2', { 'pb-0': mode === 'calendar' }]">
          <div
            class="mx-auto flex w-fit overflow-hidden rounded-md border border-[#3f51b5]"
            :class="{ 'mb-2': mode === 'years' }"
            role="group"
            :aria-label="`${label} input mode`"
          >
            <button
              v-for="option in modes"
              :key="option.value"
              type="button"
              :disabled="disabled"
              :aria-pressed="mode === option.value"
              :class="[
                'px-3 py-1 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] disabled:cursor-default disabled:opacity-50',
                mode === option.value ? 'bg-[#3f51b5] text-white' : 'bg-white text-[#3f51b5]'
              ]"
              @click="setMode(option.value)"
            >
              {{ option.label }}
            </button>
          </div>
          <input
            v-if="mode === 'years'"
            :value="yearsAgo"
            type="number"
            min="0"
            :max="currentYear - 1"
            step="1"
            :disabled="disabled"
            required
            :aria-label="`${label}: years ago`"
            :aria-invalid="!!yearsError || undefined"
            placeholder="Years ago"
            class="years-input min-h-[38px] w-full rounded-md border border-gray-300 px-3 py-1.5 outline-none focus:border-[#3f51b5] disabled:cursor-default disabled:bg-gray-200"
            @input="updateYearsAgo"
            @keydown.stop
            @keydown.enter.stop.prevent="applyYearsAgo"
          />

          <template v-if="mode === 'years'">
            <p v-if="yearsError" class="mt-2 text-sm text-red-500" role="alert">{{ yearsError }}</p>
            <button
              type="button"
              class="mt-3 rounded-md bg-[#3f51b5] px-3 py-1.5 text-sm text-white"
              @click="applyYearsAgo"
            >
              Apply
            </button>
          </template>
        </div>
      </template>
    </VueDatePicker>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { VueDatePicker } from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'
import { format, isValid, parse } from 'date-fns'

const props = withDefaults(
  defineProps<{
    modelValue: string | null
    disabled?: boolean
    maxDate?: string
    clearable?: boolean
    required?: boolean
    invalid?: boolean
    id?: string
    label: string
    teleport?: boolean
  }>(),
  { clearable: true, teleport: true }
)
const emit = defineEmits<{
  'update:modelValue': [value: string]
  'text-input': [value: Event | string]
}>()
const modes = [
  { value: 'calendar', label: 'Calendar' },
  { value: 'years', label: 'Years Ago' }
] as const
const mode = ref<'calendar' | 'years'>('calendar')
const currentYear = new Date().getFullYear()
const yearsAgo = ref('')
const yearsError = ref('')
const picker = ref<InstanceType<typeof VueDatePicker> | null>(null)

function setMode(value: 'calendar' | 'years') {
  mode.value = value
  yearsAgo.value = date.value ? String(currentYear - date.value.getFullYear()) : ''
  yearsError.value = ''
}

function updateYearsAgo(event: Event) {
  yearsAgo.value = (event.target as HTMLInputElement).value
  yearsError.value = ''
}

function applyYearsAgo() {
  const years = Number(yearsAgo.value)
  const value = parse(
    String(currentYear - years).padStart(4, '0') + '-01-01',
    'yyyy-MM-dd',
    new Date()
  )
  const maxDate = props.maxDate ? parse(props.maxDate, 'yyyy-MM-dd', new Date()) : null
  if (
    yearsAgo.value === '' ||
    !Number.isInteger(years) ||
    years < 0 ||
    years >= currentYear ||
    !isValid(value) ||
    (maxDate && value > maxDate)
  ) {
    yearsError.value = 'Enter a non-negative whole number within the allowed date range'
    return
  }
  date.value = value
  emit('text-input', format(value, 'dd/MM/yyyy'))
  picker.value?.closeMenu()
}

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

watch(
  date,
  (value) => {
    yearsAgo.value = value ? String(currentYear - value.getFullYear()) : ''
  },
  { immediate: true }
)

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

<style>
.date-picker-years-menu .dp--instance-calendar {
  display: none;
}
</style>

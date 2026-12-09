<template>
  <NavBar />
  <div class="w-full max-w-[90vw] px-4 mx-auto sm:px-8">
    <div class="py-8">
      <div class="flex flex-row justify-between w-full mb-1 sm:mb-0">
        <h2 class="text-3xl leading-tight" style="color: black">Patient Queue</h2>
      </div>
      <PatientQueueToolbar
        :search="searchTerm"
        :date="dateInput"
        :max-date="maxDate"
        :queue-count="patientVisitsFixed.length"
        @search="handleSearch"
        @date-change="handleDateChange"
        @refresh="getData"
      />
      <hr class="line" />
      <PatientQueueTable
        :items="patientVisits"
        :sort-key="sortState.key"
        :sort-asc="sortState.asc"
        @sort="sortBy"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { sortPatientVisits, type QueueSortKey } from '@shared/utils/patientVisitSort'
import NavBar from '@shared/ui/navigation/NavBar.vue'
import PatientQueueToolbar from '../components/PatientQueueToolbar.vue'
import PatientQueueTable from '../components/PatientQueueTable.vue'
import { ref, onMounted } from 'vue'
import { formatDateISO } from '@shared/utils/date'
import { fetchPatientVisitMetaByDate } from '@features/patient-queue/api/queue'
import type PatientVisitMeta from '@shared/types/PatientVisitMeta'
import { useToast } from 'vue-toast-notification'
import 'vue-toast-notification/dist/theme-sugar.css'

const toast = useToast()

const patientVisits = ref<PatientVisitMeta[]>([])
const patientVisitsFixed = ref<PatientVisitMeta[]>([])
// Unified sort state so we can reapply after data reload/filter
const sortState = ref<{ key: null | QueueSortKey; asc: boolean }>({ key: 'queueNo', asc: false })
const dateInput = ref('')
const maxDate = ref(formatDateISO(new Date()))
const searchTerm = ref('')

async function getData() {
  try {
    const storedDate = localStorage.getItem('date-input')
    const dateToRetrieve = storedDate || formatDateISO(new Date())
    const data = await fetchPatientVisitMetaByDate(dateToRetrieve)
    patientVisits.value = data
    patientVisitsFixed.value = data
    handleSearch(searchTerm.value, { skipSort: true })
    applySort()
  } catch (e) {
    console.error(e)
    toast.error('Failed to load patient queue')
  }
}

function handleSearch(val: string, opts: { skipSort?: boolean } = {}) {
  searchTerm.value = val
  const term = val.trim().toLowerCase()
  if (!term) {
    patientVisits.value = [...patientVisitsFixed.value]
  } else {
    patientVisits.value = patientVisitsFixed.value.filter(
      (p) =>
        p.queueNo?.toLowerCase().includes(term) ||
        p.name?.toLowerCase().includes(term) ||
        p.id?.toString().includes(term) ||
        p.khmerName?.toLowerCase().includes(term) ||
        (p.drugAllergies ?? '').toLowerCase().includes(term)
    )
  }
  if (!opts.skipSort) applySort()
}

function sortBy(key: QueueSortKey) {
  if (sortState.value.key === key) {
    sortState.value.asc = !sortState.value.asc
  } else {
    sortState.value.key = key
    sortState.value.asc = key !== 'id'
  }
  applySort()
}

function applySort() {
  const { key, asc } = sortState.value
  if (key) patientVisits.value = sortPatientVisits(patientVisits.value, key, asc)
}

async function handleDateChange(val: string) {
  dateInput.value = val
  localStorage.setItem('date-input', val)
  try {
    const data = await fetchPatientVisitMetaByDate(val)
    patientVisits.value = data
    patientVisitsFixed.value = data
    handleSearch(searchTerm.value, { skipSort: true })
    applySort()
  } catch (e) {
    console.error(e)
    toast.error('Failed to filter by date')
  }
}

onMounted(() => {
  const storedDate = localStorage.getItem('date-input')
  dateInput.value = storedDate || formatDateISO(new Date())
  getData()
})
</script>

<style>
.line {
  height: 1px;
  background: rgba(0, 0, 0, 0.17);
}
.even-row {
  background: #ffffff;
}
.odd-row {
  background: #f2f2f2;
}
</style>

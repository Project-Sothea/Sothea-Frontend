<template>
  <NavBar />
  <div class="w-full max-w-[90vw] px-4 mx-auto sm:px-8">
    <div class="py-8">
      <div class="flex flex-row justify-between w-full mb-1 sm:mb-0">
        <h2 class="text-3xl leading-tight" style="color: black">Patient Directory</h2>
      </div>

      <PatientDirectoryToolbar @search="handleSearch" @refresh="getData" />

      <hr class="line" />

      <PatientDirectoryTable
        :items="patientVisits"
        :sort-key="sortState.key"
        :sort-asc="sortState.asc"
        @sortById="sortById"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import NavBar from '@shared/ui/navigation/NavBar.vue'
import PatientDirectoryToolbar from '@patient-directory/components/PatientDirectoryToolbar.vue'
import PatientDirectoryTable from '@patient-directory/components/PatientDirectoryTable.vue'
import { fetchDirectoryDefault } from '@patient-directory/api/directory'
import { filterDirectory, type DirectorySearch } from '@patient-directory/utils/search'
import { useToast } from 'vue-toast-notification'
import 'vue-toast-notification/dist/theme-sugar.css'
import type PatientVisitMeta from '@shared/types/PatientVisitMeta'

const toast = useToast()
const patientVisits = ref<PatientVisitMeta[]>([])
const patientVisitsFixed = ref<PatientVisitMeta[]>([])
const search = ref<DirectorySearch>({ key: 'id', query: '' })
const sortState = ref<{ key: null | 'id'; asc: boolean }>({ key: null, asc: true })

async function getData() {
  try {
    const data = await fetchDirectoryDefault()
    patientVisitsFixed.value = data
    applySearch()
  } catch (error) {
    console.error(error)
    toast.error('Failed to load patient directory')
  }
}

function handleSearch(value: DirectorySearch) {
  search.value = value
  applySearch()
}

function applySearch() {
  patientVisits.value = filterDirectory(patientVisitsFixed.value, search.value)
  applySort()
}

function sortById() {
  if (sortState.value.key === 'id') {
    sortState.value.asc = !sortState.value.asc
  } else {
    sortState.value.key = 'id'
    // Start descending so first click shows movement
    sortState.value.asc = false
  }
  applySort()
}

function applySort() {
  const { key, asc } = sortState.value
  if (!key) return
  patientVisits.value = [...patientVisits.value].sort((a, b) => {
    const aId = a.id ?? 0
    const bId = b.id ?? 0
    return asc ? aId - bId : bId - aId
  })
}

onMounted(() => {
  getData()
})
</script>

<style scoped>
.line {
  height: 1px;
  background: rgba(0, 0, 0, 0.17);
}
</style>

<template>
  <div class="px-4 py-4 -mx-4 overflow-x-auto sm:-mx-8 sm:px-8">
    <div class="inline-block min-w-full overflow-hidden shadow">
      <table class="w-full min-w-[1240px] leading-normal">
        <thead>
          <tr>
            <SortableTableHeader
              class="px-4"
              :active="sortKey === 'queueNo'"
              :ascending="sortAsc"
              @sort="emit('sort', 'queueNo')"
            >
              Queue No.
            </SortableTableHeader>
            <SortableTableHeader
              class="px-4"
              :active="sortKey === 'id'"
              :ascending="sortAsc"
              @sort="emit('sort', 'id')"
            >
              Patient ID
            </SortableTableHeader>
            <SortableTableHeader
              class="px-10"
              :active="sortKey === 'name'"
              :ascending="sortAsc"
              @sort="emit('sort', 'name')"
            >
              Patient Name
            </SortableTableHeader>
            <SortableTableHeader
              class="px-10"
              :active="sortKey === 'khmerName'"
              :ascending="sortAsc"
              @sort="emit('sort', 'khmerName')"
            >
              Khmer Name
            </SortableTableHeader>
            <SortableTableHeader
              class="px-5"
              :active="sortKey === 'familyGroup'"
              :ascending="sortAsc"
              @sort="emit('sort', 'familyGroup')"
            >
              Family Group
            </SortableTableHeader>
            <SortableTableHeader
              class="px-3"
              :active="sortKey === 'gender'"
              :ascending="sortAsc"
              @sort="emit('sort', 'gender')"
            >
              Gender
            </SortableTableHeader>
            <SortableTableHeader
              class="px-5"
              :active="sortKey === 'drugAllergies'"
              :ascending="sortAsc"
              @sort="emit('sort', 'drugAllergies')"
            >
              Allergies
            </SortableTableHeader>
          </tr>
        </thead>
        <tbody>
          <TableRow
            v-for="(patientVisit, index) in items"
            :key="patientVisit.id"
            :queueNo="patientVisit.queueNo"
            :id="String(patientVisit.id)"
            :vid="String(patientVisit.vid)"
            :name="patientVisit.name"
            :khmerName="patientVisit.khmerName"
            :familyGroup="patientVisit.familyGroup"
            :gender="patientVisit.gender"
            :allergies="patientVisit.drugAllergies"
            :referralNeeded="patientVisit.referralNeeded"
            :sentToId="patientVisit.sentToId"
            :hasPrescriptionWithDrug="patientVisit.hasPrescriptionWithDrug"
            :allPrescriptionDrugsPacked="patientVisit.allPrescriptionDrugsPacked"
            :prescriptionDispensed="patientVisit.prescriptionDispensed"
            class="hover:cursor-pointer"
            :class="{ 'even-row': index % 2 === 0, 'odd-row': index % 2 !== 0 }"
          />
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="ts">
import SortableTableHeader from '@shared/ui/SortableTableHeader.vue'
import type { QueueSortKey } from '@shared/utils/patientVisitSort'
import TableRow from './PatientQueueTableRow.vue'
import type PatientVisitMeta from '@shared/types/PatientVisitMeta'

defineProps<{ items: PatientVisitMeta[]; sortKey: null | QueueSortKey; sortAsc: boolean }>()
const emit = defineEmits<{ (e: 'sort', key: QueueSortKey): void }>()
</script>
<style scoped>
.even-row {
  background-color: #ffffff;
}
.odd-row {
  background-color: #f2f2f2;
}
</style>

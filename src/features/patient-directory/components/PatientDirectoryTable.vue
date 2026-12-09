<template>
  <div class="px-4 py-4 -mx-4 overflow-x-auto sm:-mx-8 sm:px-8">
    <div class="inline-block min-w-full overflow-hidden shadow">
      <table class="w-full min-w-[1240px] leading-normal">
        <thead>
          <tr>
            <SortableTableHeader
              class="px-5"
              :active="sortKey === 'id'"
              :ascending="sortAsc"
              @sort="emit('sort', 'id')"
            >
              Patient ID
            </SortableTableHeader>
            <SortableTableHeader
              class="px-5"
              :active="sortKey === 'regDate'"
              :ascending="sortAsc"
              @sort="emit('sort', 'regDate')"
            >
              Reg Date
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
              :active="sortKey === 'dob'"
              :ascending="sortAsc"
              @sort="emit('sort', 'dob')"
            >
              DOB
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
              :active="sortKey === 'familyGroup'"
              :ascending="sortAsc"
              @sort="emit('sort', 'familyGroup')"
            >
              Family Group
            </SortableTableHeader>
            <SortableTableHeader
              class="px-5"
              :active="sortKey === 'contactNo'"
              :ascending="sortAsc"
              @sort="emit('sort', 'contactNo')"
            >
              Contact No.
            </SortableTableHeader>
          </tr>
        </thead>
        <tbody>
          <TableRow
            class="hover:cursor-pointer"
            v-for="(patientVisit, index) in items"
            :key="patientVisit.id"
            :id="String(patientVisit.id)"
            :vid="String(patientVisit.vid)"
            :regDate="patientVisit.regDate"
            :name="patientVisit.name"
            :khmerName="patientVisit.khmerName"
            :dob="patientVisit.dob"
            :gender="patientVisit.gender"
            :familyGroup="patientVisit.familyGroup"
            :contactNumber="patientVisit.contactNo"
            :class="{ 'even-row': index % 2 === 0, 'odd-row': index % 2 !== 0 }"
          />
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import SortableTableHeader from '@shared/ui/SortableTableHeader.vue'
import type { DirectorySortKey } from '@shared/utils/patientVisitSort'
import TableRow from '@features/patient-directory/components/PatientDirectoryTableRow.vue'
import type PatientVisitMeta from '@shared/types/PatientVisitMeta'

defineProps<{ items: PatientVisitMeta[]; sortKey: null | DirectorySortKey; sortAsc: boolean }>()

const emit = defineEmits<{ (e: 'sort', key: DirectorySortKey): void }>()
</script>

<style scoped>
.even-row {
  background-color: #ffffff;
}
.odd-row {
  background-color: #f2f2f2;
}
</style>

<template>
  <div class="flex flex-col gap-3 py-5 sm:flex-row sm:justify-between sm:items-center">
    <div class="min-w-0 flex-grow">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label class="flex flex-col gap-1 text-sm text-gray-700">
          Key
          <select
            v-model="searchKey"
            class="rounded-lg border border-gray-300 bg-gray-300 px-4 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="id">ID</option>
            <option value="name">Name</option>
            <option value="khmer_name">Khmer name</option>
            <option value="birth_year">Birth Year</option>
            <option value="contact_no">Contact No</option>
          </select>
        </label>
        <label class="flex min-w-0 flex-col gap-1 text-sm text-gray-700">
          Query
          <input
            :value="searchTerm"
            :type="searchKey === 'birth_year' ? 'number' : 'text'"
            :min="searchKey === 'birth_year' ? 1900 : undefined"
            :max="searchKey === 'birth_year' ? 2100 : undefined"
            :step="searchKey === 'birth_year' ? 1 : undefined"
            :aria-invalid="!validSearch"
            :aria-describedby="!validSearch ? 'directory-search-error' : undefined"
            class="rounded-lg border-transparent appearance-none w-full sm:w-[25rem] max-w-full bg-gray-300 border border-gray-300 py-3 px-5 text-gray-700 placeholder-gray-400 shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
            :placeholder="searchKey === 'birth_year' ? '1900–2100' : 'Search patients'"
            @input="searchTerm = ($event.target as HTMLInputElement).value"
            @keyup.enter="emitSearch"
          />
        </label>
      </div>
      <p
        v-if="!validSearch"
        id="directory-search-error"
        class="mt-1 text-sm text-red-600"
        role="alert"
      >
        Enter a whole birth year from 1900 to 2100.
      </p>
    </div>
    <div class="flex shrink-0 items-center space-x-3 hover:cursor-pointer">
      <p style="font-size: medium" class="hover:text-gray-500" @click="emit('refresh')">
        Refresh List &#x21bb;
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  isValidDirectorySearch,
  type DirectorySearch,
  type DirectorySearchKey
} from '@patient-directory/utils/search'

const emit = defineEmits<{
  (e: 'search', value: DirectorySearch): void
  (e: 'refresh'): void
}>()

const searchTerm = ref('')
const searchKey = ref<DirectorySearchKey>('id')
const validSearch = computed(() =>
  isValidDirectorySearch({ key: searchKey.value, query: searchTerm.value })
)

function emitSearch() {
  emit('search', { key: searchKey.value, query: searchTerm.value })
}

watch([searchKey, searchTerm], emitSearch)
</script>

<style scoped></style>

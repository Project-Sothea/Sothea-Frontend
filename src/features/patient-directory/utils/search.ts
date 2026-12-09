import type PatientVisitMeta from '@shared/types/PatientVisitMeta'

export type DirectorySearchKey = 'id' | 'name' | 'khmer_name' | 'birth_year' | 'contact_no'
export interface DirectorySearch {
  key: DirectorySearchKey
  query: string
}

export function isValidDirectorySearch(search: DirectorySearch): boolean {
  const query = search.query.trim()
  return (
    search.key !== 'birth_year' ||
    !query ||
    (/^\d{4}$/.test(query) && Number(query) >= 1900 && Number(query) <= 2100)
  )
}

export function filterDirectory(
  items: PatientVisitMeta[],
  search: DirectorySearch
): PatientVisitMeta[] {
  if (!isValidDirectorySearch(search)) return []
  const query = search.query.trim().toLowerCase()
  if (!query) return [...items]
  return items.filter((patient) => {
    switch (search.key) {
      case 'id':
        return patient.id?.toString().startsWith(query)
      case 'name':
        return patient.name?.toLowerCase().includes(query)
      case 'khmer_name':
        return patient.khmerName?.toLowerCase().includes(query)
      case 'birth_year':
        return patient.dob?.slice(0, 4) === query
      case 'contact_no':
        return patient.contactNo?.startsWith(query)
    }
  })
}

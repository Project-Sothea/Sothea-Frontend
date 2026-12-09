import type PatientVisitMeta from '@shared/types/PatientVisitMeta'

export type DirectorySortKey =
  'id' | 'regDate' | 'name' | 'khmerName' | 'dob' | 'gender' | 'familyGroup' | 'contactNo'

export type QueueSortKey =
  'queueNo' | 'id' | 'name' | 'khmerName' | 'familyGroup' | 'gender' | 'drugAllergies'

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

export function sortPatientVisits(
  items: PatientVisitMeta[],
  key: DirectorySortKey | QueueSortKey,
  ascending: boolean
): PatientVisitMeta[] {
  function value(patient: PatientVisitMeta): string | number | undefined | null {
    const raw = patient[key]
    if (key === 'dob' || key === 'regDate') {
      const timestamp = raw ? Date.parse(String(raw)) : NaN
      return Number.isNaN(timestamp) ? undefined : timestamp
    }
    return typeof raw === 'string' ? raw.trim() : raw
  }

  return [...items].sort((a, b) => {
    const av = value(a)
    const bv = value(b)
    // Keep missing values at the end in either direction.
    const aMissing = av == null || av === ''
    const bMissing = bv == null || bv === ''
    if (aMissing || bMissing) return Number(aMissing) - Number(bMissing)
    const comparison =
      typeof av === 'number' && typeof bv === 'number'
        ? av - bv
        : collator.compare(String(av), String(bv))
    return ascending ? comparison : -comparison
  })
}

import { describe, expect, it } from 'vitest'
import type PatientVisitMeta from '@shared/types/PatientVisitMeta'
import { sortPatientVisits } from '../patientVisitSort'

const patients = [
  { id: 10, queueNo: 'A10', name: 'beta', dob: '2000-01-01', regDate: '2026-01-01' },
  { id: 2, queueNo: 'A2', name: 'Alpha', dob: '1990-12-31', regDate: '2025-12-31' },
  { id: 3, queueNo: '', name: '', dob: undefined, regDate: 'invalid' }
] as PatientVisitMeta[]

describe('patient table sorting', () => {
  it('sorts IDs and queue numbers numerically and leaves the source unchanged', () => {
    expect(sortPatientVisits(patients, 'id', true).map((p) => p.id)).toEqual([2, 3, 10])
    expect(sortPatientVisits(patients, 'queueNo', true).map((p) => p.id)).toEqual([2, 10, 3])
    expect(sortPatientVisits(patients, 'queueNo', false).map((p) => p.id)).toEqual([10, 2, 3])
    expect(patients.map((p) => p.id)).toEqual([10, 2, 3])
  })

  it.each(['dob', 'regDate'] as const)(
    'sorts %s chronologically with missing dates last',
    (key) => {
      expect(sortPatientVisits(patients, key, true).map((p) => p.id)).toEqual([2, 10, 3])
      expect(sortPatientVisits(patients, key, false).map((p) => p.id)).toEqual([10, 2, 3])
    }
  )

  it('sorts text without case sensitivity and keeps empty values last', () => {
    expect(sortPatientVisits(patients, 'name', true).map((p) => p.id)).toEqual([2, 10, 3])
    expect(sortPatientVisits(patients, 'name', false).map((p) => p.id)).toEqual([10, 2, 3])
  })
})

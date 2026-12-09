import { describe, expect, it } from 'vitest'
import type PatientVisitMeta from '@shared/types/PatientVisitMeta'
import { filterDirectory, isValidDirectorySearch } from '../search'

const patients = [
  {
    id: 12345,
    name: 'Sok Dara',
    khmerName: 'សុខ ដារ៉ា',
    dob: '1990-12-31T00:00:00Z',
    contactNo: '012345678',
    regDate: '2026-12-09'
  },
  {
    id: 91234,
    name: 'Dara Sok',
    khmerName: 'ដារ៉ា សុខ',
    dob: '2000-01-01',
    contactNo: '123456789',
    regDate: '2026-12-09'
  },
  { id: 7, name: '', khmerName: '', regDate: '2026-12-09' }
] as PatientVisitMeta[]

describe('patient directory search', () => {
  it('matches ID and contact number only at the start', () => {
    expect(filterDirectory(patients, { key: 'id', query: '123' })).toEqual([patients[0]])
    expect(filterDirectory(patients, { key: 'contact_no', query: '123' })).toEqual([patients[1]])
    expect(filterDirectory(patients, { key: 'id', query: '234' })).toEqual([])
  })

  it('matches later words in both names and ignores English case', () => {
    expect(filterDirectory(patients, { key: 'name', query: ' DARA ' })).toEqual(
      patients.slice(0, 2)
    )
    expect(filterDirectory(patients, { key: 'khmer_name', query: 'ដារ៉ា' })).toEqual(
      patients.slice(0, 2)
    )
  })

  it('searches only the chosen key and does not match registration dates', () => {
    expect(filterDirectory(patients, { key: 'name', query: '123' })).toEqual([])
    expect(filterDirectory(patients, { key: 'name', query: '2026' })).toEqual([])
    expect(filterDirectory(patients, { key: 'birth_year', query: '2026' })).toEqual([])
  })

  it('matches birth year exactly without converting time zones', () => {
    expect(filterDirectory(patients, { key: 'birth_year', query: '1990' })).toEqual([patients[0]])
    expect(filterDirectory(patients, { key: 'birth_year', query: '2000' })).toEqual([patients[1]])
  })

  it.each(['1899', '2101', '199', '1990.5', '2e3', 'year', '-2000'])(
    'rejects invalid birth year %s',
    (query) => {
      expect(isValidDirectorySearch({ key: 'birth_year', query })).toBe(false)
      expect(filterDirectory(patients, { key: 'birth_year', query })).toEqual([])
    }
  )

  it.each(['1900', '2100'])('accepts inclusive year boundary %s', (query) => {
    expect(isValidDirectorySearch({ key: 'birth_year', query })).toBe(true)
  })

  it('restores all patients for an empty query and leaves the source unchanged', () => {
    const result = filterDirectory(patients, { key: 'birth_year', query: ' ' })
    expect(result).toEqual(patients)
    expect(result).not.toBe(patients)
    result.reverse()
    expect(patients[0].id).toBe(12345)
  })
})

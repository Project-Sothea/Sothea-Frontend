// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { effectScope, ref } from 'vue'
import type { PatientPayload } from '@patient-record/api/patient'
import { useAutoDraft } from '../useAutoDraft'
import { usePatientForm } from '../usePatientForm'

describe('patient optional fields', () => {
  it.each([
    { value: null, expected: null },
    { value: '', expected: null },
    { value: '   ', expected: null },
    { value: '  recorded value  ', expected: 'recorded value' }
  ])('builds a payload after loading optional fields containing $value', ({ value, expected }) => {
    const scope = effectScope()
    try {
      scope.run(() => {
        const form = usePatientForm()
        const patient: PatientPayload = {
          name: 'Patient',
          khmerName: 'Patient',
          dob: new Date(2000, 5, 15),
          gender: 'F',
          village: 'SO',
          familyGroup: value,
          contactNo: value,
          drugAllergies: value,
          dietaryRequirements: value
        }
        const draft = useAutoDraft<PatientPayload>({
          storageKey: ref(null),
          fields: [
            { key: 'name', ref: form.name },
            { key: 'khmerName', ref: form.khmerName },
            { key: 'dob', ref: form.dob },
            { key: 'gender', ref: form.gender },
            { key: 'village', ref: form.village },
            { key: 'familyGroup', ref: form.familyGroup },
            { key: 'contactNo', ref: form.contactNo },
            { key: 'drugAllergies', ref: form.drugAllergies },
            { key: 'dietaryRequirements', ref: form.dietaryRequirements }
          ]
        })

        draft.initialize(patient)

        expect(form.buildPayload()).toEqual({
          ...patient,
          familyGroup: expected,
          contactNo: expected,
          drugAllergies: expected,
          dietaryRequirements: expected
        })
      })
    } finally {
      scope.stop()
    }
  })
})

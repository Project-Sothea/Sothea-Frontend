import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import type FallRisk from '@patient-record/types/FallRisk'
import type VisualAcuity from '@patient-record/types/VisualAcuity'
import type HeightAndWeight from '@patient-record/types/HeightAndWeight'
import type PatientDetails from '@patient-record/types/PatientDetails'
import { calculatePaedsHeightPercentile, calculatePaedsWeightPercentile } from '@shared/utils/paeds'

export interface ReferralWarningData {
  age?: MaybeRefOrGetter<number | null>
  fallRisk?: MaybeRefOrGetter<FallRisk | null>
  visualAcuity?: MaybeRefOrGetter<VisualAcuity | null>
  temperature?: MaybeRefOrGetter<number | null>
  randBloodGlucoseMmolL?: MaybeRefOrGetter<number | null>
  avgHR?: MaybeRefOrGetter<number | null>
  systolicBp1?: MaybeRefOrGetter<number | null>
  diastolicBp1?: MaybeRefOrGetter<number | null>
  systolicBp2?: MaybeRefOrGetter<number | null>
  diastolicBp2?: MaybeRefOrGetter<number | null>
  patientDetails?: MaybeRefOrGetter<PatientDetails | null | undefined>
  heightAndWeight?: MaybeRefOrGetter<HeightAndWeight | null | undefined>
  visitDate?: MaybeRefOrGetter<Date | string | null | undefined>
}
export type ReferralWarningId =
  | 'Paeds'
  | 'Temperature'
  | 'Hypoglycaemia'
  | 'Bradycardia'
  | 'BloodPressure'
  | 'Height'
  | 'Weight'
  | 'KhmerOptics'
  | 'Physiotherapist'
  | 'Hypotension'
export interface ReferralWarning {
  id: ReferralWarningId
  message: string
  section: string
}

export function useReferralWarnings(props: ReferralWarningData) {
  const value = (key: keyof ReferralWarningData): any => toValue(props[key] as any)
  const avgSys = computed(() =>
    value('systolicBp1') != null && value('systolicBp2') != null
      ? (Number(value('systolicBp1')) + Number(value('systolicBp2'))) / 2
      : null
  )
  const avgDias = computed(() =>
    value('diastolicBp1') != null && value('diastolicBp2') != null
      ? (Number(value('diastolicBp1')) + Number(value('diastolicBp2'))) / 2
      : null
  )
  const heightWeightWarning = computed(() => {
    const age = value('age')
    const d = value('patientDetails')
    const m = value('heightAndWeight')
    const visitDate = value('visitDate')
    if (age == null || age < 0 || age >= 2 || !d || !m) return ''
    const ps = [
      ['Height', calculatePaedsHeightPercentile(d.dob, d.gender, m.height, visitDate)],
      ['Weight', calculatePaedsWeightPercentile(d.dob, d.gender, m.weight, visitDate)]
    ] as const
    return ps
      .flatMap(([label, percentile]) => {
        if (percentile == null) return []
        const p = +percentile.toFixed(2)
        return p < 15
          ? `${label} is below 15th percentile`
          : p > 85
            ? `${label} is above 85th percentile`
            : []
      })
      .join('\n')
  })
  const needsKhmerOpticsReferral = computed(() => {
    const v = value('visualAcuity')
    return !!v && (v.lEyeVision > 24 || v.rEyeVision > 24)
  })
  const visualAcuityFmt = computed(() => {
    const v = value('visualAcuity')
    if (!v) return ''
    return [
      v.lEyeVision > 24 && `L: ${v.lEyeVision}/24`,
      v.rEyeVision > 24 && `R: ${v.rEyeVision}/24`
    ]
      .filter(Boolean)
      .join(', ')
  })
  const fallRiskScore = computed(() => {
    const f = value('fallRisk')
    return f
      ? (f.sideToSideBalance ?? 0) +
          (f.semiTandemBalance ?? 0) +
          (f.tandemBalance ?? 0) +
          (f.gaitSpeedTest ?? 0) +
          (f.chairStandTest ?? 0)
      : 0
  })
  const needsPhysiotherapistReferral = computed(
    () => !!value('fallRisk') && fallRiskScore.value < 7
  )
  const warnings = computed(() => {
    const result = {} as Record<ReferralWarningId, ReferralWarning | null>
    const add = (id: ReferralWarningId, message: string, section: string) => {
      result[id] = { id, message, section }
    }
    const age = value('age')
    const temperature = value('temperature')
    const glucose = value('randBloodGlucoseMmolL')
    const hr = value('avgHR')

    if (age != null && age <= 16) add('Paeds', `PAEDS required: ${age} years old`, 'patient')

    if (temperature != null && temperature >= 38)
      add('Temperature', `Referral to ID needed (${temperature}°C)`, 'vital-stats')
    if (glucose != null && glucose < 4)
      add('Hypoglycaemia', `Hypoglycaemia (${glucose} mmol/L)`, 'vital-stats')
    if (hr != null && hr < 60)
      add('Bradycardia', `Bradycardia (${hr} beats per minute)`, 'vital-stats')

    if (
      value('systolicBp1') != null &&
      value('systolicBp1') > 90 &&
      value('diastolicBp1') != null &&
      value('diastolicBp1') > 140 &&
      avgSys.value != null &&
      avgDias.value != null
    ) {
      const reading = `High blood pressure (average: ${avgSys.value}/${avgDias.value} mmHg)`
      console.log(reading)
      if (avgSys.value > 180 || avgDias.value > 120) {
        add('BloodPressure', `${reading} [YELLOW: TO REFER]`, 'vital-stats')
      } else {
        add('BloodPressure', `${reading} [RED: ABNORMAL, PROCEED H/W]`, 'vital-stats')
      }
    } else if (avgSys.value != null && avgSys.value < 90) {
      add('Hypotension', `Hypotension (systolic: ${avgSys.value} mmHg)`, 'vital-stats')
    }

    for (const message of heightWeightWarning.value ? heightWeightWarning.value.split('\n') : [])
      add(message.startsWith('Height') ? 'Height' : 'Weight', message, 'height-weight')

    if (needsKhmerOpticsReferral.value)
      add(
        'KhmerOptics',
        `Referral to Khmer Optics needed (${visualAcuityFmt.value})`,
        'visual-acuity'
      )

    if (needsPhysiotherapistReferral.value)
      add(
        'Physiotherapist',
        `Referral to Physiotherapist needed (Fall Risk Score: ${fallRiskScore.value})`,
        'fall-risk'
      )
    return result
  })
  const warningLinks = computed(() =>
    Object.values(warnings.value).filter((warning): warning is ReferralWarning => !!warning)
  )
  return {
    heightWeightWarning,
    needsKhmerOpticsReferral,
    needsPhysiotherapistReferral,
    redFlags: computed(() => warningLinks.value.map((f) => f.message)),
    warningLinks,
    warnings
  }
}

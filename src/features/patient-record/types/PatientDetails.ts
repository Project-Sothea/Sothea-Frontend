export default interface PatientDetails {
  id?: number
  name: string
  familyGroup: string | null
  khmerName: string
  dob: Date
  gender: 'M' | 'F'
  village: string
  contactNo: string | null
  drugAllergies: string | null
  dietaryRequirements: string | null
}

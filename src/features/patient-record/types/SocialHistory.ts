export default interface SocialHistory {
  id?: number
  vid?: number
  pastSmokingHistory: boolean
  pastSmokingDetail: string | null
  currentSmokingInformation: boolean
  currentSmokingDetail: string | null
  alcoholHistory: boolean
  alcoholDetail: string | null
}

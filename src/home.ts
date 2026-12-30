import type { AccountId, AppState } from './data/types.ts'
import { myRecommendation } from './state/store.ts'

/** 계정을 바꿨을 때 처음 보여 줄 화면. 시연이 끊기지 않게 지금 할 일이 있는 곳으로 보냅니다. */
export const homeFor = (s: AppState, id: AccountId) => {
  if (id === 'harin') return '/biz'
  if (id === 'taekyung') return myRecommendation(s, 'seoyoon') ? '/questions' : '/recommend/seoyoon'
  return s.offers.some((o) => o.personId === 'seoyoon') ? '/me/offers' : '/me'
}

import { COMPANY, dayFromNow, ENVIRONMENTS, MAX_DAY_HOURS, MIN_TEXT, RECOMMENDER } from '../data/mock.ts'
import type { AppState, AskedPerson, DayPlan, Draft, Offer, Person, Recommendation, Side } from '../data/types.ts'

// 읽기

export const findPerson = (s: AppState, id = '') => s.people.find((p) => p.id === id)

/** 기업에 보이기를 켠 사람만. 지금 다니는 회사에는 보이지 않습니다. */
export const talentList = (s: AppState) =>
  s.people.filter((p) => p.visible && !p.careers.some((c) => c.to === null && c.company === COMPANY))

/** 최근에 받은 추천이 먼저 나옵니다. */
export const recommendationsOf = (s: AppState, personId: string) =>
  s.recommendations.filter((r) => r.personId === personId).reverse()

export const sharedRecommendations = (s: AppState, personId: string) => recommendationsOf(s, personId).filter((r) => r.shared)

export const latestOffer = (s: AppState, personId: string) => s.offers.findLast((o) => o.personId === personId)

/** 구직자가 제안을 수락한 뒤에만 연락처를 돌려줍니다. */
export const contactForCompany = (s: AppState, person: Person) =>
  s.offers.some((o) => o.personId === person.id && o.status === 'accepted') ? person.contact : null

/** 양쪽이 모두 답한 뒤에만 결과를 돌려줍니다. */
export const dayResult = (o: Offer) => {
  const { seeker, company } = o.after
  return seeker && company ? { seeker, company, goOn: seeker.at(-1) === true && company.at(-1) === true } : null
}

/** 거절했는지는 보지 않고 지난 날짜로만 정합니다. 거절이 구직자에게 드러나지 않게 하기 위해서입니다. */
export const askedStatus = (s: AppState, a: AskedPerson) => {
  if (s.recommendations.some((r) => r.personId === a.personId && r.careerId === a.careerId && r.authorName === a.name)) return '추천 받음'
  return a.askedAt > dayFromNow(-3) ? '답을 기다리는 중' : '아직 답이 없음'
}

export const firstSentence = (text: string) => text.match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] ?? text

export const dayProblem = (d: DayPlan): string | null => {
  if (!d.task.trim()) return '할 일을 적어 주세요'
  if (!d.date || d.date < dayFromNow(0)) return '날짜를 골라 주세요'
  if (!d.start || !d.end) return '시간을 골라 주세요'
  const hours = Number(d.end.slice(0, 2)) - Number(d.start.slice(0, 2))
  if (hours <= 0) return '끝나는 시간이 시작하는 시간보다 늦어야 합니다'
  if (hours > MAX_DAY_HOURS) return `하루 ${MAX_DAY_HOURS}시간을 넘길 수 없습니다`
  if (!(d.amount > 0)) return '금액을 적어 주세요. 하루 일하기는 유급입니다'
  return d.partner.trim() ? null : '함께할 사람을 적어 주세요'
}

export const datesProblem = (dates: string[]): string | null => {
  if (dates.some((d) => !d || d < dayFromNow(0))) return '날짜 후보 3개를 모두 골라 주세요'
  return new Set(dates).size === 3 ? null : '서로 다른 날짜를 골라 주세요'
}

/** 추천 쓰기 단계별로 다음에 갈 수 없는 이유 */
export const draftProblem = (step: number, d: Draft): string | null => {
  if (step === 0) {
    if (!d.careerId) return '함께 일한 회사를 골라 주세요'
    if (!d.relation) return '관계를 골라 주세요'
    if (!d.authorTitle.trim()) return '당시 직책을 적어 주세요'
    if (!d.from || !d.to) return '함께 일한 기간을 골라 주세요'
    return d.from > d.to ? '끝난 달이 시작한 달보다 빠릅니다' : null
  }
  if (step === 1) return d.text.trim().length < MIN_TEXT ? `${MIN_TEXT - d.text.trim().length}자 더 적어 주세요` : null
  if (step === 2) return d.environments.some((e) => ENVIRONMENTS.includes(e)) ? null : '하나 이상 골라 주세요'
  return null
}

const ymNumber = (ym: string) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7)) - 1

export const monthsBetween = (from: string, to: string) =>
  Array.from({ length: Math.max(0, ymNumber(to) - ymNumber(from) + 1) }, (_, i) => {
    const n = ymNumber(from) + i
    return `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}`
  })

export const formatMonth = (ym: string) => `${ym.slice(0, 4)}년 ${Number(ym.slice(5, 7))}월`

export const formatDuration = (from: string, to: string) => {
  const n = monthsBetween(from, to).length
  return [Math.floor(n / 12) && `${Math.floor(n / 12)}년`, n % 12 && `${n % 12}개월`].filter(Boolean).join(' ')
}

export const formatDate = (date: string) => {
  const d = new Date(`${date}T00:00:00`)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`
}

export const formatHours = (d: DayPlan) => `${Number(d.start.slice(0, 2))}~${Number(d.end.slice(0, 2))}시`

// 바꾸기: 모두 (state) => state 형태이고, 조건이 맞지 않으면 원래 상태를 돌려줍니다.

export type Change = (s: AppState) => AppState

export const updatePerson = (id: string, patch: Partial<Pick<Person, 'visible' | 'dayOk'>>): Change => (s) => ({
  ...s, people: s.people.map((p) => (p.id === id ? { ...p, ...patch } : p)),
})

export const setShared = (id: string, shared: boolean): Change => (s) => ({
  ...s, recommendations: s.recommendations.map((r) => (r.id === id ? { ...r, shared } : r)),
})

/** 같은 사람에게 다시 부탁하면 처음 부탁한 날짜를 유지합니다. */
export const askForRecommendation = (personId: string, careerId: string, name: string): Change => (s) =>
  !name.trim() || s.asked.some((a) => a.personId === personId && a.careerId === careerId && a.name === name.trim())
    ? s
    : { ...s, asked: [...s.asked, { personId, careerId, name: name.trim(), askedAt: dayFromNow(0) }] }

export const newDraft = (person: Person, careerId: string | null): Draft => {
  const career = person.careers.find((c) => c.id === careerId) ?? (person.careers.length === 1 ? person.careers[0] : undefined)
  return {
    step: 0, careerId: career?.id ?? '', relation: '', authorTitle: (career && RECOMMENDER.titles[career.company]) ?? '',
    from: '', to: '', verified: false, text: '', environments: [], acceptsQuestions: false,
  }
}

export const saveDraft = (personId: string, draft: Draft): Change => (s) => ({ ...s, drafts: { ...s.drafts, [personId]: draft } })

export const myRecommendation = (s: AppState, personId: string) =>
  s.recommendations.find((r) => r.personId === personId && r.authorName === RECOMMENDER.name)

export const setPassed = (personId: string, passed: boolean): Change => (s) => ({
  ...s, passed: [...s.passed.filter((id) => id !== personId), ...(passed ? [personId] : [])],
})

/** 새 추천은 구직자가 공개하기 전까지 기업에 보이지 않습니다. */
export const submitRecommendation = (personId: string): Change => (s) => {
  const draft = s.drafts[personId]
  if (!draft || myRecommendation(s, personId) || [0, 1, 2].some((i) => draftProblem(i, draft))) return s
  const { step: _step, ...rest } = draft
  const { [personId]: _done, ...drafts } = s.drafts
  const rec: Recommendation = {
    ...rest, id: `rec-${s.nextId}`, personId, authorName: RECOMMENDER.name,
    authorTitle: draft.authorTitle.trim(), text: draft.text.trim(), shared: false,
  }
  return { ...s, drafts, recommendations: [...s.recommendations, rec], nextId: s.nextId + 1 }
}

export const askRecommender = (recommendationId: string, text: string): Change => (s) => {
  const rec = s.recommendations.find((r) => r.id === recommendationId)
  if (!rec?.shared || !rec.acceptsQuestions || !text.trim()) return s
  return {
    ...s, nextId: s.nextId + 1,
    questions: [...s.questions, { id: `q-${s.nextId}`, recommendationId, text: text.trim(), status: 'waiting' }],
  }
}

/** answer가 null이면 거절 */
export const respondQuestion = (id: string, answer: string | null): Change => (s) => ({
  ...s,
  questions: s.questions.map((q) => {
    if (q.id !== id || q.status !== 'waiting' || answer?.trim() === '') return q
    return answer === null ? { ...q, status: 'declined' } : { ...q, status: 'answered', answer: answer.trim() }
  }),
})

export const sendOffer = (personId: string, plan: Offer['plan']): Change => (s) => {
  const person = findPerson(s, personId)
  const last = latestOffer(s, personId)
  if (!person?.visible || (last && last.status !== 'declined')) return s
  if (plan.kind === 'day' ? !person.dayOk || dayProblem(plan) : datesProblem(plan.dates)) return s
  return {
    ...s, nextId: s.nextId + 1,
    offers: [...s.offers, { id: `offer-${s.nextId}`, personId, status: 'waiting', plan, after: {} }],
  }
}

export const respondOffer = (id: string, accept: boolean, chosen?: string): Change => (s) => ({
  ...s,
  offers: s.offers.map((o): Offer => {
    if (o.id !== id || o.status !== 'waiting') return o
    if (!accept) return { ...o, status: 'declined' }
    if (o.plan.kind === 'day') return { ...o, status: 'accepted' }
    return chosen && o.plan.dates.includes(chosen) ? { ...o, status: 'accepted', plan: { ...o.plan, chosen } } : o
  }),
})

export const answerDay = (id: string, side: Side, answers: boolean[]): Change => (s) => ({
  ...s,
  offers: s.offers.map((o) =>
    o.id === id && o.status === 'accepted' && o.plan.kind === 'day' && !o.after[side] ? { ...o, after: { ...o.after, [side]: answers } } : o,
  ),
})

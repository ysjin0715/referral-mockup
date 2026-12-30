export type AccountId = 'seoyoon' | 'taekyung' | 'harin'

export interface Career {
  id: string
  company: string
  title: string
  /** YYYY-MM */
  from: string
  /** 재직 중이면 null */
  to: string | null
  tasks: string[]
}

export interface Person {
  id: string
  name: string
  job: string
  years: number
  headline: string
  careers: Career[]
  education: string[]
  contact: { email: string; phone: string }
  /** 기업에 보이기 */
  visible: boolean
  /** 하루 함께 일해 보기 가능 */
  dayOk: boolean
}

export interface Recommendation {
  id: string
  personId: string
  careerId: string
  authorName: string
  authorTitle: string
  relation: string
  from: string
  to: string
  text: string
  environments: string[]
  acceptsQuestions: boolean
  verified: boolean
  /** 구직자가 기업에 공개했는지 */
  shared: boolean
}

export interface AskedPerson {
  name: string
  personId: string
  careerId: string
  /** YYYY-MM-DD */
  askedAt: string
}

export interface Question {
  id: string
  recommendationId: string
  text: string
  status: 'waiting' | 'answered' | 'declined'
  answer?: string
}

export interface DayPlan {
  task: string
  date: string
  start: string
  end: string
  amount: number
  partner: string
}

export type Side = 'seeker' | 'company'

export interface Offer {
  id: string
  personId: string
  status: 'waiting' | 'accepted' | 'declined'
  plan: { kind: 'interview'; dates: string[]; chosen?: string } | ({ kind: 'day' } & DayPlan)
  /** 하루 일한 뒤의 답. 질문 순서대로이며 마지막이 "계속 이야기해 보고 싶으신가요?" */
  after: Partial<Record<Side, boolean[]>>
}

export interface Draft {
  step: number
  careerId: string
  relation: string
  authorTitle: string
  from: string
  to: string
  verified: boolean
  text: string
  environments: string[]
  acceptsQuestions: boolean
}

export type TaskId = 'company' | 'recommender' | 'seeker'

export interface AppState {
  accountId: AccountId
  people: Person[]
  recommendations: Recommendation[]
  asked: AskedPerson[]
  /** 오태경이 "이번에는 어려워요"를 누른 구직자. 구직자 화면에서는 쓰지 않음 */
  passed: string[]
  drafts: Record<string, Draft>
  questions: Question[]
  offers: Offer[]
  interview: { phase: 'pick' } | { phase: 'brief' | 'running' | 'done'; task: TaskId } | null
  nextId: number
}

import type { AccountId, AppState, DayPlan, Person, Recommendation, Side, TaskId } from './types.ts'

export const ACCOUNTS: { id: AccountId; name: string; role: string }[] = [
  { id: 'seoyoon', name: '한서윤', role: '구직자' },
  { id: 'taekyung', name: '오태경', role: '추천인' },
  { id: 'harin', name: '정하린', role: '기업' },
]

export const COMPANY = '루트핀테크'
export const RECOMMENDER = { name: '오태경', titles: { 모아커머스: '마케팅 팀장' } as Record<string, string> }

export const RELATIONS = ['상사였습니다', '같은 팀 동료였습니다', '팀원이었습니다', '다른 부서에서 협업했습니다']
export const ENVIRONMENTS = ['스스로 정할 때', '기준이 분명할 때', '함께 의논할 때', '빠르게 바뀔 때', '한 가지에 집중할 때']
export const MIN_TEXT = 80
export const MAX_DAY_HOURS = 8

export const SAMPLE_QUESTIONS = [
  '어떤 상황에서 힘들어했나요?',
  '다시 함께 일한다면 어떤 일을 맡기고 싶으세요?',
  '작은 회사와 잘 맞을까요?',
]

export const AFTER_QUESTIONS: Record<Side, string[]> = {
  seeker: ['실제 일이 예상과 비슷했나요?', '함께 일한 사람들과 잘 맞았나요?', '계속 이야기해 보고 싶으신가요?'],
  company: ['맡긴 일을 잘 해냈나요?', '팀과 잘 맞았나요?', '계속 이야기해 보고 싶으신가요?'],
}

// 시연할 때 빈칸을 바로 채우는 예시 문장
export const EXAMPLE_TEXT =
  '신제품 출시 2주 전에 일정이 틀어졌을 때, 서윤 님이 할 일을 다시 나눠 와서 팀 전체가 따라갔습니다. 누가 무엇을 언제까지 할지 한눈에 보여서, 출시일을 하루도 넘기지 않고 마쳤습니다.'
export const EXAMPLE_ANSWER = '우선순위가 하루에도 몇 번씩 바뀌면 힘들어했습니다. 기준만 분명하면 정말 잘합니다.'

const pad = (n: number) => String(n).padStart(2, '0')

/** 오늘에서 days일 떨어진 날. YYYY-MM-DD */
export const dayFromNow = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const lastMonth = () => {
  const d = new Date()
  d.setDate(0)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export const exampleDay = (): DayPlan => ({
  task: '신규 서비스 소개 글 1편을 팀과 함께 기획하고 초안 쓰기',
  date: dayFromNow(7),
  start: '10:00',
  end: '17:00',
  amount: 200000,
  partner: '브랜드팀 배준호 님',
})

const people = (): Person[] => [
  {
    id: 'dohyun', name: '윤도현', job: '백엔드 개발자', years: 6,
    headline: '장애가 나면 기록부터 남기는 개발자입니다.',
    careers: [
      { id: 'dohyun-1', company: '달빛로지스', title: '백엔드 개발자', from: '2023-02', to: null, tasks: ['배송 조회 시스템 개발', '장애 대응 문서 정리'] },
      { id: 'dohyun-2', company: '온도스튜디오', title: '백엔드 개발자', from: '2020-03', to: '2023-01', tasks: ['예약 서비스 개발', '결제 오류 개선'] },
    ],
    education: ['한빛공과대학교 컴퓨터공학과 졸업'],
    contact: { email: 'dohyun@example.com', phone: '010-0000-0002' }, visible: true, dayOk: false,
  },
  {
    id: 'seoyoon', name: '한서윤', job: '콘텐츠 마케터', years: 4,
    headline: '읽은 사람이 다시 찾아오는 콘텐츠를 만듭니다.',
    careers: [
      { id: 'seoyoon-1', company: '모아커머스', title: '콘텐츠 마케터', from: '2022-11', to: lastMonth(), tasks: ['주간 뉴스레터 기획과 발행', '신제품 출시 콘텐츠 제작', '고객 후기 콘텐츠 운영'] },
    ],
    education: ['가온대학교 국어국문학과 졸업'],
    contact: { email: 'seoyoon@example.com', phone: '010-0000-0001' }, visible: true, dayOk: true,
  },
  {
    id: 'garam', name: '윤가람', job: '프로덕트 디자이너', years: 5,
    headline: '사용자가 멈추는 지점을 찾아 화면을 고칩니다.',
    careers: [
      { id: 'garam-1', company: '새봄여행', title: '프로덕트 디자이너', from: '2021-04', to: '2026-09', tasks: ['예약 앱 화면 설계', '사용성 테스트 진행'] },
    ],
    education: ['새움대학교 시각디자인학과 졸업'],
    contact: { email: 'garam@example.com', phone: '010-0000-0003' }, visible: true, dayOk: true,
  },
  {
    id: 'ian', name: '서이안', job: '콘텐츠 마케터', years: 5,
    headline: '어려운 금융 상품을 쉬운 말로 풀어 씁니다.',
    careers: [
      { id: 'ian-1', company: '하늘저축', title: '콘텐츠 마케터', from: '2021-06', to: '2026-08', tasks: ['상품 안내 글 작성', '고객 질문 모음 운영'] },
    ],
    education: ['누림대학교 미디어학과 졸업'],
    contact: { email: 'ian@example.com', phone: '010-0000-0004' }, visible: true, dayOk: true,
  },
  {
    id: 'yujin', name: '남유진', job: '운영 매니저', years: 7,
    headline: '반복되는 문의를 없애는 운영을 합니다.',
    careers: [
      { id: 'yujin-1', company: '바로키친', title: '운영 매니저', from: '2019-06', to: '2026-07', tasks: ['매장 운영 기준 정리', '협력 업체 일정 관리'] },
    ],
    education: ['라온대학교 경영학과 졸업'],
    contact: { email: 'yujin@example.com', phone: '010-0000-0005' }, visible: true, dayOk: false,
  },
]

const recommendations: Recommendation[] = [
  {
    id: 'rec-doyun', personId: 'seoyoon', careerId: 'seoyoon-1', authorName: '김도윤', authorTitle: '콘텐츠 디자이너',
    relation: '같은 팀 동료였습니다', from: '2023-03', to: '2026-06',
    text: '서윤 님은 문구를 넘기기 전에 왜 이렇게 썼는지부터 설명해 주었습니다. 덕분에 같은 이미지를 두 번 만드는 일이 없었고, 디자인 의견을 내는 것도 편했습니다.',
    environments: ['함께 의논할 때', '기준이 분명할 때'], acceptsQuestions: true, verified: true, shared: true,
  },
  {
    id: 'rec-dohyun-1', personId: 'dohyun', careerId: 'dohyun-2', authorName: '신유라', authorTitle: '개발 팀장',
    relation: '상사였습니다', from: '2020-03', to: '2022-12',
    text: '연휴에 예약이 멈췄을 때, 도현 님은 원인을 찾는 동안에도 30분마다 상황을 알려 주었습니다. 고객 안내가 늦지 않았고 같은 장애는 다시 없었습니다.',
    environments: ['스스로 정할 때', '한 가지에 집중할 때'], acceptsQuestions: true, verified: true, shared: true,
  },
  {
    id: 'rec-dohyun-2', personId: 'dohyun', careerId: 'dohyun-2', authorName: '최민재', authorTitle: '서비스 기획자',
    relation: '다른 부서에서 협업했습니다', from: '2021-05', to: '2023-01',
    text: '안 된다고만 말하지 않고 언제, 어떤 방식이면 되는지 늘 함께 알려 주었습니다. 기획을 바꿔야 할 때도 이유를 이해하고 바꿀 수 있었습니다.',
    environments: ['기준이 분명할 때'], acceptsQuestions: false, verified: true, shared: true,
  },
  {
    id: 'rec-garam', personId: 'garam', careerId: 'garam-1', authorName: '임하늘', authorTitle: '프로덕트 매니저',
    relation: '같은 팀 동료였습니다', from: '2021-06', to: '2026-05',
    text: '회의에서 의견이 갈리면 가람 님은 사용자 다섯 명을 만나고 왔습니다. 그 뒤로는 취향이 아니라 본 것을 두고 이야기하게 됐습니다.',
    environments: ['함께 의논할 때', '빠르게 바뀔 때'], acceptsQuestions: true, verified: true, shared: true,
  },
  {
    id: 'rec-yujin', personId: 'yujin', careerId: 'yujin-1', authorName: '권소라', authorTitle: '매장 매니저',
    relation: '팀원이었습니다', from: '2020-01', to: '2025-12',
    text: '매장마다 다르던 재고 확인 방식을 유진 님이 직접 돌아보고 하나로 모았습니다. 새로 온 직원도 첫날부터 혼자 확인할 수 있었습니다.',
    environments: ['기준이 분명할 때'], acceptsQuestions: true, verified: false, shared: true,
  },
]

export const createInitialState = (): AppState => ({
  accountId: 'seoyoon',
  people: people(),
  recommendations,
  asked: [
    { name: '김도윤', personId: 'seoyoon', careerId: 'seoyoon-1', askedAt: dayFromNow(-12) },
    { name: '오태경', personId: 'seoyoon', careerId: 'seoyoon-1', askedAt: dayFromNow(-5) },
  ],
  passed: [],
  drafts: {},
  questions: [],
  offers: [],
  interview: null,
  nextId: 1,
})

const taekyungRecommendation: Recommendation = {
  id: 'rec-taekyung', personId: 'seoyoon', careerId: 'seoyoon-1', authorName: RECOMMENDER.name, authorTitle: '마케팅 팀장',
  relation: '상사였습니다', from: '2022-11', to: lastMonth(), text: EXAMPLE_TEXT,
  environments: ['기준이 분명할 때', '스스로 정할 때'], acceptsQuestions: true, verified: true, shared: true,
}

export const TASKS: Record<TaskId, { label: string; situation: string; questions: string[]; path: string; start: () => AppState }> = {
  company: {
    label: '기업',
    situation: '콘텐츠 마케터가 필요합니다. 만나고 싶은 사람을 찾아보세요.',
    questions: ['모르는 사람의 추천인데 믿을 만했나요?', '최근 소개로 뽑은 분은 누가 소개했나요?', '하루 일하기를 제안한다면 무엇이 걸리나요?'],
    path: '/biz',
    start: () => ({ ...createInitialState(), accountId: 'harin', recommendations: [...recommendations, taekyungRecommendation] }),
  },
  recommender: {
    label: '추천인',
    situation: '전 동료가 추천을 부탁했습니다. 평소처럼 해 보세요.',
    questions: ['어떤 동료라면 써 주시겠어요?', '기업의 질문도 받아 주시겠어요?'],
    path: '/recommend/seoyoon',
    start: () => ({ ...createInitialState(), accountId: 'taekyung' }),
  },
  seeker: {
    label: '구직자',
    situation: '하루 함께 일해 보자는 제안을 받았습니다. 정해 보세요.',
    questions: ['무엇을 보고 정했나요?', '최근 일을 구할 때 회사에 대해 가장 알기 어려웠던 것은 무엇인가요?'],
    path: '/me/offers',
    start: () => ({
      ...createInitialState(),
      recommendations: [...recommendations, taekyungRecommendation],
      questions: [{ id: 'q-task', recommendationId: 'rec-taekyung', text: SAMPLE_QUESTIONS[0], status: 'answered', answer: EXAMPLE_ANSWER }],
      offers: [{ id: 'offer-task', personId: 'seoyoon', status: 'waiting', plan: { kind: 'day', ...exampleDay() }, after: {} }],
    }),
  },
}

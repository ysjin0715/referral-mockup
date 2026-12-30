import { useEffect, useRef } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { RecommendationCard } from '../components/Profile.tsx'
import { Button, Choice, ExampleButton, fieldClass, linkClass, Notice, Sheet } from '../components/ui.tsx'
import { ENVIRONMENTS, EXAMPLE_TEXT, MIN_TEXT, RECOMMENDER, RELATIONS } from '../data/mock.ts'
import type { Career, Draft, Person } from '../data/types.ts'
import { useApp } from '../state/AppContext.tsx'
import { draftProblem, findPerson, formatMonth, monthsBetween, myRecommendation, newDraft, saveDraft, setPassed, submitRecommendation } from '../state/store.ts'

export function Recommend() {
  const { personId = '' } = useParams()
  const { state, account, change } = useApp()
  const person = findPerson(state, personId)

  if (!person) return <Notice title="추천할 사람을 찾을 수 없습니다">받은 링크를 다시 확인해 주세요.</Notice>
  if (account.id === person.id) {
    return <Notice title="동료에게 보내는 추천 링크입니다">함께 일한 사람에게 이 링크를 보내 주세요. <Link to="/me" className={linkClass}>내 이력서로 가기</Link></Notice>
  }
  if (account.id !== 'taekyung') return <Notice title="추천인 계정에서 볼 수 있는 화면입니다" />
  if (myRecommendation(state, person.id)) {
    return (
      <Notice title="추천을 보냈습니다">
        <p>{person.name} 님이 공개하면 기업에 보입니다.</p>
        <Link to="/questions" className={`${linkClass} mt-3 inline-block`}>받은 질문 보기</Link>
      </Notice>
    )
  }
  if (state.passed.includes(person.id)) {
    return (
      <Notice title="알겠습니다">
        <p>{person.name} 님에게는 거절로 표시되지 않습니다.</p>
        <Button className="mt-4" onClick={() => change(setPassed(person.id, false))}>마음이 바뀌었어요</Button>
      </Notice>
    )
  }
  return <Form person={person} />
}

const TITLES = [
  '어떻게 함께 일했나요?',
  '이 분과 함께 일하며 가장 기억에 남는 일은 무엇인가요?',
  '어떤 환경에서 일을 잘했나요?',
  '기업의 질문을 받을 수 있나요?',
  '이렇게 보냅니다',
]

function Form({ person }: { person: Person }) {
  const { state, change, notify } = useApp()
  const [params] = useSearchParams()
  const draft = state.drafts[person.id] ?? newDraft(person, params.get('career'))
  const set = (patch: Partial<Draft>) => change(saveDraft(person.id, { ...draft, ...patch }))
  const { step } = draft
  const problem = draftProblem(step, draft)
  const last = step === TITLES.length - 1

  const heading = useRef<HTMLHeadingElement>(null)
  const go = (to: number) => { moved.current = true; set({ step: to }) }
  const moved = useRef(false)
  useEffect(() => {
    if (!moved.current) return
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [step])

  return (
    <Sheet className="mx-auto max-w-2xl">
      <div className="flex justify-between gap-3 text-sm text-graphite">
        <p><strong className="text-ink">{person.name}</strong> 님 추천, 약 2분</p>
        <p>{step + 1} / {TITLES.length}</p>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-desk" aria-hidden>
        <div className="h-full bg-pen transition-[width]" style={{ width: `${((step + 1) / TITLES.length) * 100}%` }} />
      </div>
      <h1 ref={heading} tabIndex={-1} className="mt-6 mb-5 text-2xl leading-snug font-bold tracking-tight">{TITLES[step]}</h1>

      {step === 0 && <Relation person={person} draft={draft} set={set} />}
      {step === 1 && (
        <>
          <textarea aria-label={TITLES[1]} rows={7} value={draft.text} onChange={(e) => set({ text: e.target.value })} className={fieldClass} />
          <p className="mt-1 mb-3 text-sm text-graphite">{draft.text.trim().length}자 (최소 {MIN_TEXT}자)</p>
          {!state.interview && <ExampleButton onClick={() => set({ text: EXAMPLE_TEXT })} />}
        </>
      )}
      {step === 2 && (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-graphite">하나 이상 골라 주세요.</legend>
          {ENVIRONMENTS.map((x) => {
            const on = draft.environments.includes(x)
            return <Choice key={x} type="checkbox" name="env" label={x} checked={on} onChange={() => set({ environments: on ? draft.environments.filter((e) => e !== x) : [...draft.environments, x] })} />
          })}
        </fieldset>
      )}
      {step === 3 && (
        <Choice type="checkbox" name="accepts" label="기업의 질문을 받을 수 있어요" checked={draft.acceptsQuestions} onChange={() => set({ acceptsQuestions: !draft.acceptsQuestions })}>
          <span className="block text-sm text-graphite">질문마다 거절할 수 있습니다. 답변은 질문한 기업에만 보이고, {person.name} 님에게는 보이지 않습니다.</span>
        </Choice>
      )}
      {step === 4 && (
        <>
          <RecommendationCard rec={{ ...draft, authorName: RECOMMENDER.name }} />
          <p className="mt-3 text-sm text-graphite">
            {draft.acceptsQuestions ? '기업의 질문을 받습니다.' : '기업의 질문은 받지 않습니다.'} {person.name} 님이 공개를 고르면 기업에 보입니다.
          </p>
        </>
      )}

      <div className="mt-8 border-t border-line pt-4">
        <p role="status" className="min-h-6 text-sm text-graphite">{problem}</p>
        <div className="mt-2 flex gap-2">
          {step > 0 && <Button onClick={() => go(step - 1)}>이전</Button>}
          <Button
            variant="primary" className="flex-1" disabled={problem !== null}
            onClick={() => {
              if (!last) return go(step + 1)
              change(submitRecommendation(person.id))
              notify('추천을 보냈습니다')
              window.scrollTo(0, 0)
            }}
          >
            {last ? '추천 보내기' : '다음'}
          </Button>
        </div>
        {step === 0 && (
          <div className="mt-5 text-center">
            <Button variant="text" onClick={() => change(setPassed(person.id, true))}>이번에는 어려워요</Button>
            <p className="text-sm text-graphite">상대에게는 거절로 표시되지 않습니다</p>
          </div>
        )}
      </div>
    </Sheet>
  )
}

function Relation({ person, draft, set }: { person: Person; draft: Draft; set: (patch: Partial<Draft>) => void }) {
  const career = person.careers.find((c) => c.id === draft.careerId)
  return (
    <div className="space-y-6">
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">함께 일한 회사</legend>
        {person.careers.map((c) => (
          <Choice key={c.id} type="radio" name="career" label={c.company} checked={c.id === draft.careerId}
            onChange={() => set({ careerId: c.id, from: '', to: '', verified: false, authorTitle: RECOMMENDER.titles[c.company] ?? '' })} />
        ))}
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-semibold">{person.name} 님과의 관계</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {RELATIONS.map((r) => <Choice key={r} type="radio" name="relation" label={r} checked={draft.relation === r} onChange={() => set({ relation: r })} />)}
        </div>
      </fieldset>
      <label className="block font-semibold">
        당시 내 직책
        <input value={draft.authorTitle} onChange={(e) => set({ authorTitle: e.target.value })} className={`${fieldClass} font-normal`} />
      </label>
      {career && (
        <fieldset>
          <legend className="font-semibold">함께 일한 기간</legend>
          <div className="mt-1 grid grid-cols-2 gap-3">
            <Month label="시작한 달" career={career} value={draft.from} onChange={(from) => set({ from })} />
            <Month label="끝난 달" career={career} value={draft.to} onChange={(to) => set({ to })} />
          </div>
        </fieldset>
      )}
      <div>
        {draft.verified
          ? <p className="rounded-md bg-pen-wash px-4 py-3 font-semibold text-pen">함께 일한 사실 확인됨</p>
          : <Button onClick={() => set({ verified: true })}>함께 일한 사실 확인하기</Button>}
        <p className="mt-2 text-sm text-graphite">확인하면 추천에 표시가 붙습니다. 목업이라 누르면 바로 확인됩니다.</p>
      </div>
    </div>
  )
}

function Month({ label, career, value, onChange }: { label: string; career: Career; value: string; onChange: (v: string) => void }) {
  const now = new Date()
  const end = career.to ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  return (
    <label className="text-sm">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={fieldClass}>
        <option value="">고르기</option>
        {monthsBetween(career.from, end).map((m) => <option key={m} value={m}>{formatMonth(m)}</option>)}
      </select>
    </label>
  )
}

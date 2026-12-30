import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button, Choice, ExampleButton, fieldClass, linkClass, Notice, Sheet } from '../components/ui.tsx'
import { dayFromNow, exampleDay, MAX_DAY_HOURS } from '../data/mock.ts'
import type { DayPlan } from '../data/types.ts'
import { useApp } from '../state/AppContext.tsx'
import { datesProblem, dayProblem, findPerson, latestOffer, sendOffer, talentList } from '../state/store.ts'

const HOURS = Array.from({ length: 17 }, (_, i) => `${String(i + 6).padStart(2, '0')}:00`)
const EMPTY: DayPlan = { task: '', date: '', start: '', end: '', amount: 0, partner: '' }

export function BizOffer() {
  const { personId = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const { state, change, notify } = useApp()
  const navigate = useNavigate()
  const [dates, setDates] = useState(['', '', ''])
  const [day, setDay] = useState(EMPTY)

  const person = findPerson(state, personId)
  const back = <Link to={`/biz/person/${personId}`} className={linkClass}>이력서로 돌아가기</Link>
  if (!person || !talentList(state).includes(person)) return <Notice title="지금은 제안을 보낼 수 없습니다">{back}</Notice>
  const last = latestOffer(state, person.id)
  if (last && last.status !== 'declined') return <Notice title="이미 보낸 제안이 있습니다">{back}</Notice>

  const isDay = person.dayOk && params.get('type') === 'day'
  const problem = isDay ? dayProblem(day) : datesProblem(dates)
  const set = (patch: Partial<DayPlan>) => setDay({ ...day, ...patch })

  return (
    <Sheet className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">{person.name} 님에게 제안 보내기</h1>
      {person.dayOk && (
        <fieldset className="mt-5 grid gap-2 sm:grid-cols-2">
          <legend className="sr-only">제안 방식</legend>
          <Choice type="radio" name="type" label="면접" checked={!isDay} onChange={() => setParams({ type: 'interview' }, { replace: true })} />
          <Choice type="radio" name="type" label="하루 함께 일해 보기" checked={isDay} onChange={() => setParams({ type: 'day' }, { replace: true })} />
        </fieldset>
      )}
      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (problem) return
          change(sendOffer(person.id, isDay ? { kind: 'day', ...day } : { kind: 'interview', dates }))
          notify(`${person.name} 님에게 제안을 보냈습니다`)
          navigate(`/biz/person/${person.id}`)
        }}
      >
        {isDay ? (
          <div className="space-y-5">
            <p className="text-graphite">하루 일하기는 유급입니다. 아래를 모두 적어야 보낼 수 있습니다.</p>
            <label className="block font-semibold">
              할 일
              <textarea name="task" rows={2} value={day.task} onChange={(e) => set({ task: e.target.value })} className={`${fieldClass} font-normal`} />
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <label className="col-span-2 font-semibold sm:col-span-1">
                날짜
                <input name="date" type="date" min={dayFromNow(0)} value={day.date} onChange={(e) => set({ date: e.target.value })} className={`${fieldClass} font-normal`} />
              </label>
              {(['start', 'end'] as const).map((k) => (
                <label key={k} className="font-semibold">
                  {k === 'start' ? '시작' : '끝'}
                  <select name={k} value={day[k]} onChange={(e) => set({ [k]: e.target.value })} className={`${fieldClass} font-normal`}>
                    <option value="">고르기</option>
                    {HOURS.map((h) => <option key={h}>{h}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <p className="-mt-3 text-sm text-graphite">하루 {MAX_DAY_HOURS}시간까지 적을 수 있습니다.</p>
            <label className="block font-semibold">
              금액(원) <span className="text-sm font-normal text-graphite">목업용 금액</span>
              <input
                name="amount" inputMode="numeric" value={day.amount ? day.amount.toLocaleString('ko-KR') : ''}
                onChange={(e) => set({ amount: Number(e.target.value.replace(/\D/g, '').slice(0, 9)) })} className={`${fieldClass} font-normal`}
              />
            </label>
            <label className="block font-semibold">
              함께할 사람
              <input name="partner" value={day.partner} onChange={(e) => set({ partner: e.target.value })} className={`${fieldClass} font-normal`} />
            </label>
            {!state.interview && <ExampleButton onClick={() => setDay(exampleDay())} />}
          </div>
        ) : (
          <fieldset className="space-y-3">
            <legend className="mb-2 font-semibold">면접 날짜 후보 3개</legend>
            {dates.map((d, i) => (
              <label key={i} className="block text-sm">
                후보 {i + 1}
                <input type="date" min={dayFromNow(0)} value={d} onChange={(e) => setDates(dates.map((x, j) => (i === j ? e.target.value : x)))} className={fieldClass} />
              </label>
            ))}
          </fieldset>
        )}
        <div className="mt-8 border-t border-line pt-4">
          <p role="status" className="min-h-6 text-sm text-graphite">{problem ?? '수락하면 연락처가 보입니다.'}</p>
          <Button type="submit" variant="primary" className="mt-2 w-full" disabled={problem !== null}>제안 보내기</Button>
        </div>
      </form>
    </Sheet>
  )
}

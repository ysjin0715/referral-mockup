import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Button, Choice, Notice, Sheet } from '../components/ui.tsx'
import { AFTER_QUESTIONS, COMPANY } from '../data/mock.ts'
import type { Side } from '../data/types.ts'
import { useApp } from '../state/AppContext.tsx'
import { answerDay, dayResult, findPerson } from '../state/store.ts'

export function AfterDay() {
  const { offerId } = useParams()
  const { state, account, change, notify } = useApp()
  const [answers, setAnswers] = useState<(boolean | null)[]>([null, null, null])
  const offer = state.offers.find((o) => o.id === offerId)
  const side: Side | null = account.id === offer?.personId ? 'seeker' : account.id === 'harin' ? 'company' : null

  if (!offer || !side || offer.status !== 'accepted' || offer.plan.kind !== 'day') return <Notice title="볼 수 없는 화면입니다" />

  const names: Record<Side, string> = { seeker: findPerson(state, offer.personId)?.name ?? '', company: COMPANY }
  const other = names[side === 'seeker' ? 'company' : 'seeker']
  const result = dayResult(offer)

  if (result) {
    return (
      <Sheet className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold">{result.goOn ? '다음 이야기를 이어 가세요' : '여기까지 하기로 했습니다'}</h1>
        <p className="mt-1 text-sm text-graphite">이 답은 두 사람만 볼 수 있습니다. 이력서나 추천에는 남지 않습니다.</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {(['seeker', 'company'] as const).map((s) => (
            <section key={s}>
              <h2 className="border-b-2 border-ink pb-1 font-bold">{names[s]}</h2>
              <dl className="mt-3 space-y-3">
                {AFTER_QUESTIONS[s].map((q, i) => (
                  <div key={q}><dt className="text-sm text-graphite">{q}</dt><dd className="font-semibold">{result[s][i] ? '예' : '아니요'}</dd></div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </Sheet>
    )
  }
  if (offer.after[side]) return <Notice title="답을 보냈습니다">{other}의 답도 모이면 양쪽에 동시에 공개됩니다.</Notice>

  return (
    <Sheet className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">하루 함께 일해 보니 어떠셨나요?</h1>
      <p className="mt-1 text-graphite">양쪽이 모두 답하면 동시에 공개됩니다. 두 사람만 보고, 이력서나 추천에는 남지 않습니다.</p>
      <div className="mt-6 space-y-6">
        {AFTER_QUESTIONS[side].map((q, i) => (
          <fieldset key={q}>
            <legend className="mb-2 font-semibold">{q}</legend>
            <div className="grid grid-cols-2 gap-2">
              {[true, false].map((v) => (
                <Choice key={String(v)} type="radio" name={`after-${i}`} label={v ? '예' : '아니요'} checked={answers[i] === v} onChange={() => setAnswers(answers.map((a, j) => (i === j ? v : a)))} />
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <Button
        variant="primary" className="mt-8 w-full" disabled={answers.includes(null)}
        onClick={() => { change(answerDay(offer.id, side, answers.map((a) => a === true))); notify('답을 보냈습니다'); window.scrollTo(0, 0) }}
      >
        답 보내기
      </Button>
    </Sheet>
  )
}

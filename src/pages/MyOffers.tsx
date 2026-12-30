import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DayDetails } from '../components/DayDetails.tsx'
import { Button, Choice, linkClass, Sheet } from '../components/ui.tsx'
import { COMPANY } from '../data/mock.ts'
import type { Offer } from '../data/types.ts'
import { useApp } from '../state/AppContext.tsx'
import { formatDate, recommendationsOf, respondOffer } from '../state/store.ts'

export function MyOffers() {
  const { state, account } = useApp()
  const offers = state.offers.filter((o) => o.personId === account.id).reverse()
  const asked = recommendationsOf(state, account.id).flatMap((r) =>
    state.questions.filter((q) => q.recommendationId === r.id).map((q) => ({ id: q.id, text: q.text, name: r.authorName })),
  )

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">받은 제안</h1>
      {offers.length === 0 && <Sheet><p>아직 받은 제안이 없습니다. 제안이 오면 여기에 보입니다.</p></Sheet>}
      {offers.map((o) => <OfferCard key={o.id} offer={o} />)}
      <Sheet>
        <h2 className="text-lg font-bold">추천인이 받은 질문</h2>
        <p className="text-sm text-graphite">질문만 볼 수 있습니다. 답변은 질문한 기업에만 보입니다.</p>
        {asked.length === 0 ? <p className="mt-3">아직 받은 질문이 없습니다.</p> : (
          <ul className="mt-2 divide-y divide-line">
            {asked.map((q) => (
              <li key={q.id} className="py-3">
                {q.text}
                <span className="block text-sm text-graphite">{COMPANY}에서 {q.name} 님에게</span>
              </li>
            ))}
          </ul>
        )}
      </Sheet>
    </div>
  )
}

function OfferCard({ offer }: { offer: Offer }) {
  const { change, notify } = useApp()
  const [chosen, setChosen] = useState('')
  const { plan } = offer
  const waiting = offer.status === 'waiting'

  return (
    <Sheet>
      <h2 className="mb-4 font-semibold">{COMPANY}의 {plan.kind === 'day' ? '하루 함께 일해 보기' : '면접'} 제안</h2>
      {plan.kind === 'day' ? <DayDetails plan={plan} /> : waiting ? (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-graphite">가능한 날짜를 하나 골라 주세요.</legend>
          {plan.dates.map((d) => <Choice key={d} type="radio" name={offer.id} label={formatDate(d)} checked={chosen === d} onChange={() => setChosen(d)} />)}
        </fieldset>
      ) : plan.chosen && <p className="text-xl font-bold">{formatDate(plan.chosen)}</p>}

      {waiting && (
        <div className="mt-6 border-t border-line pt-4">
          <p className="text-sm">수락하면 이메일과 전화번호가 {COMPANY}에 공개됩니다.</p>
          <div className="mt-3 flex gap-2">
            <Button
              variant="primary" className="flex-1" disabled={plan.kind === 'interview' && !chosen}
              onClick={() => { change(respondOffer(offer.id, true, chosen)); notify('제안을 수락했습니다') }}
            >
              수락하기
            </Button>
            <Button onClick={() => { change(respondOffer(offer.id, false)); notify('제안을 거절했습니다') }}>거절하기</Button>
          </div>
        </div>
      )}
      {offer.status === 'accepted' && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="font-semibold">수락했습니다. {COMPANY}에 연락처가 공개되었습니다.</p>
          {plan.kind === 'day' && <Link to={`/day/${offer.id}`} className={`${linkClass} mt-2 inline-block`}>하루 일한 뒤 답하기</Link>}
        </div>
      )}
      {offer.status === 'declined' && <p className="mt-5 border-t border-line pt-4 text-graphite">거절한 제안입니다.</p>}
    </Sheet>
  )
}

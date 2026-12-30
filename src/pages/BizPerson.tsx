import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DayDetails } from '../components/DayDetails.tsx'
import { Profile } from '../components/Profile.tsx'
import { Button, fieldClass, linkClass, Notice, Sheet } from '../components/ui.tsx'
import { SAMPLE_QUESTIONS } from '../data/mock.ts'
import type { Person, Recommendation } from '../data/types.ts'
import { useApp } from '../state/AppContext.tsx'
import { askRecommender, contactForCompany, findPerson, formatDate, latestOffer, sharedRecommendations, talentList } from '../state/store.ts'

export function BizPerson() {
  const { personId } = useParams()
  const { state } = useApp()
  const [asking, setAsking] = useState<string | null>(null)
  const person = findPerson(state, personId)

  // 제안을 수락한 사람은 "기업에 보이기"를 끄더라도 약속을 확인할 수 있게 합니다.
  const allowed = person && (talentList(state).includes(person) || contactForCompany(state, person))
  if (!person || !allowed) return <Notice title="지금은 볼 수 없는 이력서입니다"><Link to="/biz" className={linkClass}>인재 목록으로</Link></Notice>

  const recommendations = sharedRecommendations(state, person.id)
  const target = recommendations.find((r) => r.id === asking)

  return (
    <div className={`mx-auto max-w-3xl space-y-4 ${target ? 'lg:mx-0 lg:max-w-[calc(100%-22rem)]' : ''}`}>
      <Link to="/biz" className="inline-block text-sm text-graphite underline underline-offset-4">인재 목록으로</Link>
      <Profile
        person={person}
        recommendations={recommendations}
        note="구직자가 공개한 추천입니다"
        renderActions={(r) => <Conversation rec={r} onAsk={() => setAsking(r.id)} />}
      />
      <OfferStatus person={person} />
      {target && <AskPanel key={target.id} rec={target} person={person} onClose={() => setAsking(null)} />}
    </div>
  )
}

function Conversation({ rec, onAsk }: { rec: Recommendation; onAsk: () => void }) {
  const { state } = useApp()
  const list = state.questions.filter((q) => q.recommendationId === rec.id)
  return (
    <>
      {list.length > 0 && (
        <ol data-testid="conversation" className="mt-5 space-y-3">
          {list.map((q) => (
            <li key={q.id} className="space-y-2">
              <p className="ml-auto w-fit max-w-[85%] rounded-lg bg-ink px-4 py-2.5 text-white">{q.text}</p>
              {q.status === 'answered' ? (
                <div className="w-fit max-w-[85%] rounded-lg bg-white px-4 py-2.5">
                  <p className="text-sm font-bold text-pen">{rec.authorName}</p>
                  <p>{q.answer}</p>
                </div>
              ) : (
                <p className="text-sm text-graphite">{q.status === 'waiting' ? `${rec.authorName} 님의 답을 기다리는 중` : `${rec.authorName} 님이 이 질문에는 답하지 않기로 했습니다`}</p>
              )}
            </li>
          ))}
        </ol>
      )}
      {rec.acceptsQuestions && <Button variant="primary" className="mt-5 min-h-13! w-full text-base!" onClick={onAsk}>{rec.authorName} 님에게 직접 묻기</Button>}
    </>
  )
}

function AskPanel({ rec, person, onClose }: { rec: Recommendation; person: Person; onClose: () => void }) {
  const { change, notify } = useApp()
  const [text, setText] = useState('')
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])

  return (
    <section
      aria-labelledby="ask-title"
      className="fixed inset-x-0 bottom-0 z-40 max-h-[85vh] overflow-y-auto rounded-t-xl bg-white p-5 shadow-2xl sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-96 sm:rounded-none sm:p-7"
    >
      <h2 id="ask-title" className="text-xl font-bold">{rec.authorName} 님에게 직접 묻기</h2>
      <p className="mt-1 text-sm text-graphite">답변은 우리 회사에만 보입니다. {person.name} 님에게는 질문만 보입니다.</p>
      <div className="mt-4 space-y-2">
        {SAMPLE_QUESTIONS.map((q) => <Button key={q} className="w-full text-left font-normal!" onClick={() => setText(q)}>{q}</Button>)}
      </div>
      <form className="mt-4" onSubmit={(e) => { e.preventDefault(); change(askRecommender(rec.id, text)); notify(`${rec.authorName} 님에게 질문을 보냈습니다`); onClose() }}>
        <label className="font-semibold">
          질문
          <textarea autoFocus rows={3} value={text} onChange={(e) => setText(e.target.value)} className={`${fieldClass} font-normal`} />
        </label>
        <div className="mt-3 flex gap-2">
          <Button type="submit" variant="primary" className="flex-1" disabled={!text.trim()}>질문 보내기</Button>
          <Button onClick={onClose}>닫기</Button>
        </div>
      </form>
    </section>
  )
}

const offerButton = 'flex min-h-11 flex-1 items-center justify-center rounded-md border border-graphite/50 px-4 py-2 text-center text-sm font-semibold hover:border-ink'

function OfferStatus({ person }: { person: Person }) {
  const { state } = useApp()
  const offer = latestOffer(state, person.id)
  const contact = contactForCompany(state, person)

  if (!offer || offer.status === 'declined') {
    return (
      <Sheet>
        <h2 className="text-lg font-bold">{person.name} 님 만나기</h2>
        {offer && <p className="mt-1 text-graphite">지난 제안은 이번에는 어렵다고 답했습니다.</p>}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link to={`/biz/offer/${person.id}?type=interview`} className={offerButton}>면접 제안</Link>
          {person.dayOk && <Link to={`/biz/offer/${person.id}?type=day`} className={offerButton}>하루 함께 일해 보기 제안</Link>}
        </div>
      </Sheet>
    )
  }
  return (
    <Sheet>
      <h2 className="mb-4 text-lg font-bold">
        {offer.plan.kind === 'day' ? '하루 함께 일해 보기' : '면접'} {offer.status === 'waiting' ? '제안을 보냈습니다. 답을 기다리는 중입니다' : '제안을 수락했습니다'}
      </h2>
      {offer.plan.kind === 'day' ? <DayDetails plan={offer.plan} /> : (
        <p>{offer.plan.chosen ? <strong>{formatDate(offer.plan.chosen)}</strong> : offer.plan.dates.map(formatDate).join(', ')}</p>
      )}
      {contact && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="font-semibold">연락처</p>
          <p>{contact.phone}, {contact.email}</p>
          {offer.plan.kind === 'day' && <Link to={`/day/${offer.id}`} className={`${linkClass} mt-3 inline-block`}>하루 일한 뒤 답하기</Link>}
        </div>
      )}
    </Sheet>
  )
}

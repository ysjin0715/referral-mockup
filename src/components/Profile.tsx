import type { ReactNode } from 'react'
import type { Person, Recommendation } from '../data/types.ts'
import { formatDuration, formatMonth } from '../state/store.ts'
import { Sheet } from './ui.tsx'

export function Signature({ rec }: { rec: Pick<Recommendation, 'authorName' | 'authorTitle'> }) {
  return (
    <p>
      <span className="border-b-2 border-pen pb-0.5 text-lg font-bold text-pen">{rec.authorName}</span>
      <span className="ml-2 text-sm">당시 {rec.authorTitle}</span>
    </p>
  )
}

export function RecommendationCard({ rec, children }: { rec: Omit<Recommendation, 'id' | 'personId' | 'careerId' | 'shared'>; children?: ReactNode }) {
  return (
    <article className="rounded-md bg-pen-wash p-4 sm:p-5">
      <p className="mb-3 text-lg leading-relaxed">{rec.text}</p>
      <Signature rec={rec} />
      <p className="mt-2 text-sm text-graphite">
        {rec.relation.replace(/였습니다|이었습니다|했습니다/, '')}, {formatDuration(rec.from, rec.to)} 함께 일함
        {rec.verified && <span className="block font-semibold text-ink">함께 일한 사실 확인됨</span>}
      </p>
      <p className="mt-2 text-sm">이럴 때 일을 잘합니다: {rec.environments.join(', ')}</p>
      {children}
    </article>
  )
}

/** 이력서 본문. 구직자 화면, 미리 보기, 기업 화면이 함께 씁니다. */
export function Profile({
  person, recommendations, note, renderActions, renderCareerEnd,
}: {
  person: Person
  recommendations: Recommendation[]
  note?: string
  renderActions?: (rec: Recommendation) => ReactNode
  renderCareerEnd?: (careerId: string) => ReactNode
}) {
  return (
    <Sheet>
      <h1 className="text-3xl font-extrabold tracking-tight">{person.name}</h1>
      <p className="font-semibold">{person.job}, 경력 {person.years}년</p>
      <p className="mt-3 text-lg">{person.headline}</p>
      {person.dayOk && <p className="mt-2 text-sm font-semibold">하루 함께 일해 보기 가능</p>}

      <h2 className="mt-8 border-b-2 border-ink pb-2 text-xl font-bold">경력</h2>
      {note && recommendations.length > 0 && <p className="mt-3 text-sm text-graphite">{note}</p>}
      <div className="divide-y divide-line">
        {person.careers.map((c) => (
          <section key={c.id} className="py-5">
            <h3 className="text-lg font-bold">{c.company}</h3>
            <p className="text-sm text-graphite">{c.title}, {formatMonth(c.from)} ~ {c.to ? formatMonth(c.to) : '현재'}</p>
            <ul className="mt-2 list-disc pl-5">{c.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
            <div className="mt-4 space-y-3 empty:hidden">
              {recommendations.filter((r) => r.careerId === c.id).map((r) => (
                <RecommendationCard key={r.id} rec={r}>{renderActions?.(r)}</RecommendationCard>
              ))}
            </div>
            {renderCareerEnd?.(c.id)}
          </section>
        ))}
      </div>
      <h2 className="mt-4 border-b-2 border-ink pb-2 text-xl font-bold">학력</h2>
      <ul className="mt-3">{person.education.map((x) => <li key={x}>{x}</li>)}</ul>
    </Sheet>
  )
}

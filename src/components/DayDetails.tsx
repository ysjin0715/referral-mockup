import type { DayPlan } from '../data/types.ts'
import { formatDate, formatHours } from '../state/store.ts'

export function DayDetails({ plan }: { plan: DayPlan }) {
  return (
    <>
      <p className="text-sm font-semibold text-graphite">이날 하는 일</p>
      <p className="text-xl leading-snug font-bold">{plan.task}</p>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
        <dt className="text-graphite">날짜</dt><dd>{formatDate(plan.date)}</dd>
        <dt className="text-graphite">시간</dt><dd>{formatHours(plan)}</dd>
        <dt className="text-graphite">금액</dt>
        <dd><strong>{plan.amount.toLocaleString('ko-KR')}원</strong> <span className="text-sm text-graphite">(목업용 금액)</span></dd>
        <dt className="text-graphite">함께할 사람</dt><dd>{plan.partner}</dd>
      </dl>
    </>
  )
}

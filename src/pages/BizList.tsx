import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Signature } from '../components/Profile.tsx'
import { fieldClass } from '../components/ui.tsx'
import { useApp } from '../state/AppContext.tsx'
import { firstSentence, sharedRecommendations, talentList } from '../state/store.ts'

export function BizList() {
  const { state } = useApp()
  const [job, setJob] = useState('')
  const all = talentList(state)
  const list = all.filter((p) => !job || p.job === job)

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">함께 일한 사람이 추천합니다</h1>
          <p className="text-graphite">구직자가 공개한 추천입니다. 추천한 분에게 직접 물어볼 수 있습니다.</p>
        </div>
        <label className="w-full text-sm font-semibold sm:w-56">
          직무
          <select value={job} onChange={(e) => setJob(e.target.value)} className={`${fieldClass} font-normal`}>
            <option value="">모든 직무</option>
            {[...new Set(all.map((p) => p.job))].map((j) => <option key={j}>{j}</option>)}
          </select>
        </label>
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {list.map((p) => {
          const rec = sharedRecommendations(state, p.id)[0]
          return (
            <li key={p.id}>
              <Link to={`/biz/person/${p.id}`} className="flex h-full flex-col rounded-lg bg-white p-5 transition-shadow hover:shadow-md sm:p-7">
                <p className="mb-4 text-xl leading-relaxed font-semibold sm:text-2xl sm:leading-relaxed">{rec ? firstSentence(rec.text) : p.headline}</p>
                {rec ? <Signature rec={rec} /> : <p className="text-sm">{p.name} 님의 소개</p>}
                <div className="mt-auto pt-6">
                  <p className="border-t border-line pt-4"><strong>{p.name}</strong> {p.job}, 경력 {p.years}년</p>
                  {p.dayOk && <p className="text-sm text-graphite">하루 함께 일해 보기 가능</p>}
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
      {list.length === 0 && <p className="mt-6">이 직무로 찾은 사람이 없습니다. 다른 직무를 골라 보세요.</p>}
    </>
  )
}

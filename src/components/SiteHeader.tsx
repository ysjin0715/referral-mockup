import { Link, NavLink } from 'react-router-dom'
import type { AccountId } from '../data/types.ts'
import { useApp } from '../state/AppContext.tsx'

const NAV: Record<AccountId, [string, string][]> = {
  seoyoon: [['/me', '내 이력서'], ['/me/offers', '받은 제안']],
  taekyung: [['/recommend/seoyoon', '추천 쓰기'], ['/questions', '받은 질문']],
  harin: [['/biz', '인재 목록']],
}

export function SiteHeader() {
  const { account } = useApp()
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-5xl items-center px-4">
        <Link to="/" className="py-3 text-lg font-extrabold tracking-tight">함께일해본</Link>
        <nav className="ml-auto flex gap-4 text-sm">
          {NAV[account.id].map(([to, label]) => (
            <NavLink
              key={to} to={to} end={to === '/me'}
              className={({ isActive }) => `flex min-h-12 items-center border-b-2 ${isActive ? 'border-pen font-semibold' : 'border-transparent text-graphite'}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}

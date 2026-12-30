import { useNavigate } from 'react-router-dom'
import { ACCOUNTS } from '../data/mock.ts'
import { homeFor } from '../home.ts'
import { useApp } from '../state/AppContext.tsx'

export function DemoBar() {
  const { state, account, change, reset, notify } = useApp()
  const navigate = useNavigate()
  const { interview } = state

  if (interview?.phase === 'running') {
    return (
      <aside aria-label="진행자용" className="flex justify-end bg-ink px-4">
        <button
          type="button"
          onClick={() => { change((s) => ({ ...s, interview: { ...interview, phase: 'done' } })); window.scrollTo(0, 0) }}
          className="min-h-8 text-xs text-white underline underline-offset-4 focus-visible:outline-white"
        >
          과제 끝내기
        </button>
      </aside>
    )
  }

  const link = 'min-h-11 rounded px-1 underline underline-offset-4 focus-visible:outline-white'
  return (
    <aside aria-label="데모용 막대" className="bg-ink text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 px-4 py-1.5 text-sm">
        <span className="hidden text-white/75 sm:inline">데모용 계정 바꾸기</span>
        <div className="flex gap-1">
          {ACCOUNTS.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={a.id === account.id}
              onClick={() => {
                change((s) => ({ ...s, accountId: a.id }))
                notify('')
                navigate(homeFor(state, a.id))
                window.scrollTo(0, 0)
              }}
              className={`min-h-11 rounded px-2 focus-visible:outline-white ${a.id === account.id ? 'bg-white font-semibold text-ink' : 'hover:bg-white/15'}`}
            >
              {a.name}<span className="ml-1 hidden opacity-75 sm:inline">{a.role}</span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <button type="button" className={link} onClick={() => change((s) => ({ ...s, interview: { phase: 'pick' } }))}>인터뷰</button>
          <button type="button" className={link} onClick={() => { reset(); navigate('/me'); notify('처음 상태로 되돌렸습니다') }}>
            <span className="hidden sm:inline">데모 </span>초기화
          </button>
        </div>
      </div>
    </aside>
  )
}

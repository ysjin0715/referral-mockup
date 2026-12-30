import { useNavigate } from 'react-router-dom'
import { TASKS } from '../data/mock.ts'
import type { TaskId } from '../data/types.ts'
import { useApp } from '../state/AppContext.tsx'
import { Button, Sheet } from './ui.tsx'

/** 과제 고르기, 상황 설명, 끝난 뒤 질문. 답은 저장하지 않습니다. */
export function Interview() {
  const { state, change, reset } = useApp()
  const navigate = useNavigate()
  const { interview } = state
  if (!interview) return null

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-8">
      <Sheet>
        {interview.phase === 'pick' && (
          <>
            <h1 className="text-2xl font-bold">인터뷰 과제 고르기</h1>
            <p className="mt-1 text-graphite">과제를 고르면 지금까지의 데모 상태는 지워집니다.</p>
            <div className="mt-5 space-y-2">
              {(Object.keys(TASKS) as TaskId[]).map((id) => (
                <Button
                  key={id}
                  className="block w-full text-left"
                  onClick={() => change(() => ({ ...TASKS[id].start(), interview: { phase: 'brief', task: id } }))}
                >
                  {TASKS[id].label}
                  <span className="block font-normal text-graphite">{TASKS[id].situation}</span>
                </Button>
              ))}
            </div>
            <Button variant="text" className="mt-3" onClick={() => change((s) => ({ ...s, interview: null }))}>데모로 돌아가기</Button>
          </>
        )}
        {interview.phase === 'brief' && (
          <>
            <h1 className="text-2xl leading-snug font-bold">{TASKS[interview.task].situation}</h1>
            <Button
              variant="primary"
              className="mt-6 w-full"
              onClick={() => {
                navigate(TASKS[interview.task].path)
                change((s) => ({ ...s, interview: { phase: 'running', task: interview.task } }))
              }}
            >
              시작하기
            </Button>
          </>
        )}
        {interview.phase === 'done' && (
          <>
            <h1 className="sr-only">끝난 뒤 질문</h1>
            <ul className="space-y-6 text-2xl leading-snug font-bold">
              {TASKS[interview.task].questions.map((q) => <li key={q}>{q}</li>)}
            </ul>
            <Button variant="text" className="mt-8" onClick={() => { reset(); navigate('/me') }}>처음 상태의 데모로 돌아가기</Button>
          </>
        )}
      </Sheet>
    </main>
  )
}

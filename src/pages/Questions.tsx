import { useState } from 'react'
import { Button, ExampleButton, fieldClass, Sheet } from '../components/ui.tsx'
import { COMPANY, EXAMPLE_ANSWER, RECOMMENDER } from '../data/mock.ts'
import type { Question } from '../data/types.ts'
import { useApp } from '../state/AppContext.tsx'
import { findPerson, respondQuestion } from '../state/store.ts'

export function Questions() {
  const { state } = useApp()
  const mine = state.questions
    .map((q) => ({ q, rec: state.recommendations.find((r) => r.id === q.recommendationId) }))
    .filter(({ rec }) => rec?.authorName === RECOMMENDER.name)
    .reverse()

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">받은 질문</h1>
        <p className="text-graphite">답변은 질문한 기업에만 보입니다.</p>
      </div>
      {mine.length === 0 && <Sheet><p>아직 받은 질문이 없습니다. 추천을 본 기업이 질문하면 여기에 보입니다.</p></Sheet>}
      {mine.map(({ q, rec }) => <QuestionCard key={q.id} question={q} about={findPerson(state, rec?.personId)?.name ?? ''} />)}
    </div>
  )
}

function QuestionCard({ question, about }: { question: Question; about: string }) {
  const { state, change, notify } = useApp()
  const [text, setText] = useState('')
  return (
    <Sheet>
      <p className="text-sm text-graphite">{COMPANY}에서 {about} 님에 대해</p>
      <h2 className="text-xl font-bold">{question.text}</h2>
      {question.status === 'waiting' && (
        <form className="mt-4" onSubmit={(e) => { e.preventDefault(); change(respondQuestion(question.id, text)); notify('답변을 보냈습니다') }}>
          <label className="font-semibold">
            답변
            <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} className={`${fieldClass} font-normal`} />
          </label>
          <p className="mt-1 text-sm text-graphite">답변은 질문한 기업에만 보입니다. {about} 님에게는 질문만 보입니다.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="submit" variant="primary" disabled={!text.trim()}>답하기</Button>
            <Button onClick={() => { change(respondQuestion(question.id, null)); notify('질문을 거절했습니다') }}>거절하기</Button>
            {!state.interview && <ExampleButton onClick={() => setText(EXAMPLE_ANSWER)} />}
          </div>
        </form>
      )}
      {question.status === 'answered' && <p className="mt-3 rounded-md bg-pen-wash p-4">{question.answer}</p>}
      {question.status === 'declined' && <p className="mt-3 text-graphite">거절한 질문입니다.</p>}
    </Sheet>
  )
}

import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { DemoBar } from './components/DemoBar.tsx'
import { Interview } from './components/Interview.tsx'
import { SiteHeader } from './components/SiteHeader.tsx'
import { Notice } from './components/ui.tsx'
import { ACCOUNTS } from './data/mock.ts'
import type { AccountId } from './data/types.ts'
import { homeFor } from './home.ts'
import { AfterDay } from './pages/AfterDay.tsx'
import { BizList } from './pages/BizList.tsx'
import { BizOffer } from './pages/BizOffer.tsx'
import { BizPerson } from './pages/BizPerson.tsx'
import { MyOffers } from './pages/MyOffers.tsx'
import { MyResume } from './pages/MyResume.tsx'
import { Questions } from './pages/Questions.tsx'
import { Recommend } from './pages/Recommend.tsx'
import { useApp } from './state/AppContext.tsx'

export default function App() {
  const { state, account, toast } = useApp()
  const only = (id: AccountId, page: ReactNode) =>
    account.id === id ? page : <Notice title={`${ACCOUNTS.find((a) => a.id === id)?.role} 계정에서 볼 수 있는 화면입니다`} />

  if (state.interview && state.interview.phase !== 'running') return <Interview />

  return (
    <>
      <DemoBar />
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-24">
        <Routes>
          <Route path="/me" element={only('seoyoon', <MyResume />)} />
          <Route path="/me/offers" element={only('seoyoon', <MyOffers />)} />
          <Route path="/recommend/:personId" element={<Recommend />} />
          <Route path="/questions" element={only('taekyung', <Questions />)} />
          <Route path="/biz" element={only('harin', <BizList />)} />
          <Route path="/biz/person/:personId" element={only('harin', <BizPerson />)} />
          <Route path="/biz/offer/:personId" element={only('harin', <BizOffer />)} />
          <Route path="/day/:offerId" element={<AfterDay key={account.id} />} />
          <Route path="*" element={<Navigate to={homeFor(state, account.id)} replace />} />
        </Routes>
      </main>
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
        {toast && <p className="rounded-md bg-ink px-4 py-3 text-sm text-white shadow-lg">{toast}</p>}
      </div>
    </>
  )
}

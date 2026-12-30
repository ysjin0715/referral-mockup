import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { ACCOUNTS, createInitialState } from '../data/mock.ts'
import type { AppState } from '../data/types.ts'
import type { Change } from './store.ts'

const STORAGE_KEY = 'referral-mockup-v1'

const load = (): AppState => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return { ...createInitialState(), ...JSON.parse(saved) }
  } catch {
    // 저장된 값을 읽을 수 없으면 처음 상태로 시작합니다.
  }
  return createInitialState()
}

interface AppContextValue {
  state: AppState
  account: (typeof ACCOUNTS)[number]
  change: (fn: Change) => void
  reset: () => void
  toast: string
  notify: (message: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(load)
  const [toast, setToast] = useState('')
  const timer = useRef<number>(undefined)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  // 다른 탭에서 바꾼 내용을 이 탭에도 반영합니다.
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue !== JSON.stringify(state)) setState(load())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [state])

  const notify = useCallback((message: string) => {
    setToast(message)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(''), 3000)
  }, [])

  const change = useCallback((fn: Change) => setState(fn), [])
  const reset = useCallback(() => setState(createInitialState()), [])
  const account = ACCOUNTS.find((a) => a.id === state.accountId) ?? ACCOUNTS[0]

  return <AppContext value={{ state, account, change, reset, toast, notify }}>{children}</AppContext>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('AppProvider 안에서만 쓸 수 있습니다.')
  return value
}

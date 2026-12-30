import type { ButtonHTMLAttributes, ReactNode } from 'react'

const BUTTON = {
  primary: 'bg-pen text-white hover:bg-pen/90 disabled:bg-line disabled:text-graphite',
  secondary: 'border border-graphite/50 bg-white text-ink hover:border-ink disabled:border-line disabled:text-graphite',
  text: 'px-1! text-graphite underline underline-offset-4 hover:text-ink',
}

export function Button({
  variant = 'secondary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTON }) {
  return (
    <button
      type="button"
      className={`min-h-11 rounded-md px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${BUTTON[variant]} ${className}`}
      {...props}
    />
  )
}

export function Sheet({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-lg bg-white p-5 sm:p-8 ${className}`}>{children}</section>
}

export function Switch({
  label, hint, checked, disabled, onChange,
}: { label: string; hint: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className={`flex min-h-11 items-start justify-between gap-4 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-graphite">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden
        className="relative mt-1 h-7 w-12 shrink-0 rounded-full bg-graphite/50 transition-colors peer-checked:bg-pen peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pen after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  )
}

/** 라디오와 체크박스를 누르기 쉬운 줄로 보여 줍니다. */
export function Choice({
  type, name, label, checked, onChange, children,
}: {
  type: 'radio' | 'checkbox'
  name: string
  label: string
  checked: boolean
  onChange: () => void
  children?: ReactNode
}) {
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-pen ${
        checked ? 'border-pen bg-pen-wash' : 'border-line bg-white hover:border-graphite'
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="mt-1 size-4 shrink-0 accent-pen outline-none" />
      <span className="min-w-0 flex-1">
        <span className={children ? 'font-semibold' : ''}>{label}</span>
        {children}
      </span>
    </label>
  )
}

export const fieldClass =
  'mt-1 block w-full rounded-md border border-graphite/50 bg-white px-3 py-2.5 text-base text-ink placeholder:text-graphite/70'

export const linkClass = 'font-semibold text-pen underline underline-offset-4'

export function Notice({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Sheet className="mx-auto max-w-2xl">
      <h1 className="text-xl font-bold">{title}</h1>
      {children && <div className="mt-2">{children}</div>}
    </Sheet>
  )
}

/** 시연용으로 빈칸을 채우는 버튼. 서비스 버튼과 구분되게 점선으로 표시합니다. */
export function ExampleButton({ onClick }: { onClick: () => void }) {
  return <Button className="border-dashed!" onClick={onClick}>예시로 채우기 <span className="font-normal text-graphite">(데모용)</span></Button>
}

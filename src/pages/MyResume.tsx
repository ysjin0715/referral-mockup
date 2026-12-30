import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Profile } from '../components/Profile.tsx'
import { Button, fieldClass, Sheet, Switch } from '../components/ui.tsx'
import type { Person } from '../data/types.ts'
import { useApp } from '../state/AppContext.tsx'
import { askedStatus, askForRecommendation, findPerson, recommendationsOf, setShared, sharedRecommendations, updatePerson } from '../state/store.ts'

export function MyResume() {
  const { state, account, change, notify } = useApp()
  const navigate = useNavigate()
  const [preview, setPreview] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const person = findPerson(state, account.id)
  if (!person) return null
  const hidden = recommendationsOf(state, person.id).filter((r) => !r.shared).length

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_19rem]">
      <Sheet className="space-y-4 sm:p-5! lg:sticky lg:top-4 lg:order-last">
        <Switch
          label="기업에 보이기"
          hint={person.visible ? '기업의 인재 목록에 나옵니다' : '기업에 보이지 않습니다'}
          checked={person.visible || confirming}
          onChange={(on) => { if (on) setConfirming(true); else { setConfirming(false); change(updatePerson(person.id, { visible: false })) } }}
        />
        {confirming && (
          <div className="rounded-md border border-ink p-3 text-sm">
            <p className="font-semibold">켜기 전에 확인해 주세요</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              <li>기업이 추천인에게 직접 질문할 수 있습니다.</li>
              <li>누가 어떤 질문을 받았는지는 볼 수 있지만, 답변은 볼 수 없습니다.</li>
              <li>지금 다니는 회사에는 보이지 않습니다.</li>
            </ul>
            <div className="mt-3 flex gap-2">
              <Button variant="primary" onClick={() => { change(updatePerson(person.id, { visible: true })); setConfirming(false) }}>확인하고 켜기</Button>
              <Button onClick={() => setConfirming(false)}>취소</Button>
            </div>
          </div>
        )}
        <Switch
          label="하루 함께 일해 보기 가능"
          hint={person.dayOk ? '면접과 하루 일하기를 제안받습니다' : '면접만 제안받습니다'}
          checked={person.dayOk}
          onChange={(dayOk) => change(updatePerson(person.id, { dayOk }))}
        />
        <Button className="w-full" onClick={() => setPreview(!preview)}>{preview ? '내 이력서로 돌아가기' : '기업에 보이는 모습'}</Button>
        {!state.interview && (
          <Button
            className="w-full border-dashed!"
            disabled={!person.visible}
            onClick={() => {
              change((s) => ({ ...s, accountId: 'harin' }))
              notify('')
              navigate(`/biz/person/${person.id}`)
              window.scrollTo(0, 0)
            }}
          >
            정하린 화면에서 보기 <span className="font-normal text-graphite">(데모용)</span>
          </Button>
        )}
        {hidden > 0 && <p className="text-sm text-graphite">공개하지 않은 추천 {hidden}건은 기업에 보이지 않습니다. 이 안내는 나에게만 보입니다.</p>}
      </Sheet>

      {preview ? (
        <div>
          <p className="mb-3 rounded-md bg-ink px-4 py-3 text-sm text-white">
            {person.visible ? '기업에 보이는 모습입니다. 연락처는 제안을 수락한 뒤에만 보입니다.' : '지금은 기업에 보이지 않습니다. 켜면 아래처럼 보입니다.'}
          </p>
          <Profile person={person} recommendations={sharedRecommendations(state, person.id)} note="구직자가 공개한 추천입니다" />
        </div>
      ) : (
        <Profile
          person={person}
          recommendations={recommendationsOf(state, person.id)}
          renderActions={(r) => (
            <div className="mt-4 border-t border-line pt-3">
              <Switch
                label="이 추천 공개하기"
                hint={r.shared ? '기업에 보입니다' : '나에게만 보입니다'}
                checked={r.shared}
                onChange={(on) => change(setShared(r.id, on))}
              />
            </div>
          )}
          renderCareerEnd={(careerId) => <AskPanel person={person} careerId={careerId} />}
        />
      )}
    </div>
  )
}

function AskPanel({ person, careerId }: { person: Person; careerId: string }) {
  const { state, change, notify } = useApp()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const asked = state.asked.filter((a) => a.personId === person.id && a.careerId === careerId)
  const link = `${location.origin}${import.meta.env.BASE_URL}recommend/${person.id}?career=${careerId}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      notify('링크를 복사했습니다. 함께 일한 사람에게 보내 주세요')
    } catch {
      notify('자동으로 복사하지 못했습니다. 아래 링크를 직접 복사해 주세요')
    }
  }

  if (!open) return <Button variant="primary" className="mt-4" onClick={() => { setOpen(true); void copy() }}>추천 부탁하기 (링크 복사)</Button>

  return (
    <div className="mt-4 rounded-md border border-line p-4">
      <p className="font-semibold">추천 부탁하기</p>
      <div className="flex items-end gap-2">
        <input readOnly aria-label="추천 부탁 링크" value={link} onFocus={(e) => e.target.select()} className={`${fieldClass} text-sm!`} />
        <Button className="shrink-0" onClick={copy}>복사</Button>
      </div>
      <h4 className="mt-5 font-semibold">부탁한 사람</h4>
      <ul className="divide-y divide-line">
        {asked.map((a) => (
          <li key={a.name} className="flex justify-between gap-3 py-2"><span>{a.name}</span><span className="text-graphite">{askedStatus(state, a)}</span></li>
        ))}
      </ul>
      <form
        className="mt-3 flex items-end gap-2"
        onSubmit={(e) => { e.preventDefault(); change(askForRecommendation(person.id, careerId, name)); setName('') }}
      >
        <label className="flex-1 text-sm">
          다른 사람에게 링크를 보냈다면 이름을 적어 두세요
          <input value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
        </label>
        <Button type="submit" className="shrink-0" disabled={!name.trim()}>추가</Button>
      </form>
    </div>
  )
}

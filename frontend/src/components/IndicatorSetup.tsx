import { useRef, useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { createIndicator, type IndicatorFields } from '../services/indicatorService'
import type { Indicator } from '../types/indicator'
import { TopicHint } from './DeviceEditor'

interface Props {
  deviceId: number
  indicators: Indicator[]
}

export default function IndicatorSetup({ deviceId, indicators }: Props) {
  const client = useQueryClient()
  const dialog = useRef<HTMLDialogElement>(null)
  const [notice, setNotice] = useState('')
  const [duplicate, setDuplicate] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const save = useMutation({
    mutationFn: (fields: IndicatorFields) => createIndicator(deviceId, fields),
    retry: false,
    onSuccess: async (created) => {
      const queryKey = ['indicators', deviceId]
      await client.cancelQueries({ queryKey, exact: true })
      client.setQueryData<Indicator[]>(queryKey, (list) =>
        list && !list.some((item) => item.id === created.id) ? [...list, created] : list,
      )
      void client.invalidateQueries({ queryKey, exact: true })
      dialog.current?.close()
      setNotice(`چراغ ${created.code} ثبت شد.`)
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (save.isPending) return
    const data = new FormData(event.currentTarget)
    const field = (key: string) => String(data.get(key) ?? '').trim()
    const code = field('code')
    const name = field('name')
    if (!code || !name) return
    if (indicators.some((item) => item.code === code)) {
      setDuplicate(true)
      return
    }
    setDuplicate(false)
    save.mutate({ name, code, color: field('color'), description: field('description') })
  }

  const conflict = isAxiosError(save.error) && save.error.response?.status === 409
  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="refresh-action rounded-xl px-4 text-sm"
          onClick={() => {
            save.reset()
            setNotice('')
            setDuplicate(false)
            dialog.current?.querySelector('form')?.reset()
            dialog.current?.showModal()
          }}>
          + افزودن چراغ
        </button>
        <button type="button" className="panel-shortcut" aria-expanded={showGuide}
          onClick={() => setShowGuide(!showGuide)}>
          {showGuide ? 'بستن راهنما' : 'راهنمای اتصال MQTT'}
        </button>
        <span role="status" className="text-sm">{notice}</span>
      </div>
      {showGuide && (
        <div className="mt-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 pb-4">
          <TopicHint id={deviceId} />
          {indicators.length ? (
            <>
              <p className="my-3 text-sm">نمونه قالب پیام با آخرین وضعیت ثبت‌شده، صرفاً برای نمایش</p>
              <pre dir="ltr" className="max-h-60 overflow-auto rounded-lg bg-[var(--color-background)] p-3 text-left text-xs">
                {JSON.stringify({ deviceId, indicators: indicators.map(({ code, isOn }) => ({ code, isOn })) }, null, 2)}
              </pre>
            </>
          ) : <p className="mt-3 text-sm">برای مشاهده نمونه پیام، اولین چراغ را ثبت کنید.</p>}
        </div>
      )}
      <dialog ref={dialog} className="device-editor" aria-labelledby="indicator-title"
        onCancel={(event) => { if (save.isPending) event.preventDefault() }}>
        <form className="space-y-4 p-5" onSubmit={submit}>
          <h2 id="indicator-title" className="text-lg font-bold">افزودن چراغ به تابلوی {deviceId.toLocaleString('fa-IR')}</h2>
          <fieldset disabled={save.isPending} className="min-w-0 space-y-3 text-sm">
            <label className="block">کد چراغ در پیام MQTT
              <input required name="code" dir="ltr" maxLength={50} pattern=".*\S.*"
                autoComplete="off" placeholder="L1" onChange={() => { setDuplicate(false); save.reset() }} />
            </label>
            <p className="text-xs text-[var(--color-text-secondary)]">کد باید دقیقاً با پیام سنسور، از جمله حروف بزرگ و کوچک، مطابقت داشته باشد.</p>
            <label className="block">نام چراغ
              <input required name="name" maxLength={100} pattern=".*\S.*" placeholder="مثلاً هشدار دما" />
            </label>
            <label className="block">رنگ چراغ
              <select name="color" required defaultValue="" className="mt-2 block w-full rounded-xl border p-2">
                <option disabled value="">انتخاب رنگ</option>
                <option value="red">قرمز</option>
                <option value="yellow">زرد</option>
                <option value="green">سبز</option>
                <option value="blue">آبی</option>
                <option value="orange">نارنجی</option>
              </select>
            </label>
            <label className="block">توضیح اختیاری
              <input name="description" maxLength={255} />
            </label>
          </fieldset>
          {(duplicate || save.isError) && (
            <p role="alert" className="text-sm text-[var(--color-danger)]">
              {duplicate || conflict ? 'این کد قبلاً برای این تابلو ثبت شده است.' : 'ثبت تأیید نشد. اتصال و فهرست چراغ‌ها را بررسی کنید.'}
            </p>
          )}
          <div className="flex gap-3">
            <button type="submit" className="refresh-action rounded-xl px-5 text-sm" disabled={save.isPending}>
              {save.isPending ? 'در حال ثبت…' : 'ثبت چراغ'}
            </button>
            <button type="button" className="panel-shortcut" disabled={save.isPending}
              onClick={() => dialog.current?.close()}>انصراف</button>
          </div>
        </form>
      </dialog>
    </section>
  )
}

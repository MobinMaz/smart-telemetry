import { useEffect, useRef, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { saveDevice, type DeviceFields } from '../services/deviceService'
import type { Device } from '../types/device'

interface DeviceEditorProps {
  device: Device | null
  onCancel: () => void
  onSaved: (device: Device) => void
}

export function TopicHint({ id }: { id: number }) {
  return (
    <div className="mt-3 rounded-xl bg-[var(--color-surface-secondary)] p-3 text-xs leading-6">
      <p>موضوع MQTT برای دستگاه {id.toLocaleString('fa-IR')}</p>
      <code className="block select-all text-left text-[var(--color-accent)]" dir="ltr">
        telemetry/devices/{id}/indicators
      </code>
      <p>شناسه پیام (deviceId) باید با شناسه دستگاه یکی باشد. پیش از ارسال، کد هر چراغ را برای همین دستگاه ثبت کنید.</p>
    </div>
  )
}

export default function DeviceEditor({ device, onCancel, onSaved }: DeviceEditorProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: (fields: DeviceFields) => saveDevice(fields, device?.id),
    retry: false,
    onSuccess: async (saved) => {
      await client.cancelQueries({ queryKey: ['devices'], exact: true })
      client.setQueryData<Device[]>(['devices'], (list) => {
        if (!list) return list
        return device
          ? list.map((item) => item.id === saved.id ? saved : item)
          : [saved, ...list.filter((item) => item.id !== saved.id)]
      })
      void client.invalidateQueries({ queryKey: ['devices'], exact: true })
      onSaved(saved)
    },
  })

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (save.isPending) return
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const location = String(data.get('location') ?? '').trim()
    if (name && location) save.mutate({ name, location })
  }

  const response = isAxiosError(save.error) ? save.error.response : undefined
  const status = response?.status
  const missingDevice = device && status === 404 && response?.data?.message === 'Device not found'

  return (
    <dialog
      ref={dialog}
      aria-labelledby="editor-title"
      onCancel={(event) => {
        event.preventDefault()
        if (!save.isPending) onCancel()
      }}
      className="device-editor"
    >
      <form onSubmit={submit} className="space-y-5 p-5 sm:p-6">
        <h2 id="editor-title" className="text-xl font-bold">
          {device ? 'ویرایش دستگاه' : 'افزودن دستگاه'}
        </h2>
        <fieldset disabled={save.isPending} className="min-w-0 space-y-4">
          <label className="block text-sm" htmlFor="device-name">
            نام دستگاه
            <input id="device-name" name="name" required maxLength={100} pattern=".*\S.*"
              title="نام دستگاه را وارد کنید" defaultValue={device?.name}
              placeholder="مثلاً تابلوی توزیع اصلی" autoComplete="off" />
          </label>
          <label className="block text-sm" htmlFor="device-location">
            محل نصب
            <input id="device-location" name="location" required maxLength={150} pattern=".*\S.*"
              title="محل نصب را وارد کنید" defaultValue={device?.location}
              placeholder="مثلاً سالن تولید، خط یک" autoComplete="off" />
          </label>
        </fieldset>
        {device ? <TopicHint id={device.id} /> : (
          <p className="text-sm leading-7 text-[var(--color-text-secondary)]">
            دستگاه با وضعیت آفلاین ثبت می‌شود. شناسه و موضوع MQTT پس از ثبت نمایش داده می‌شوند.
          </p>
        )}
        {save.isError && (
          <p role="alert" className="text-sm text-[var(--color-danger)]">
            {missingDevice ? 'دستگاه پیدا نشد. فهرست را به‌روز کنید.'
              : status === 404 ? 'مسیر ذخیره در سرور پیدا نشد. نسخه و آدرس API را بررسی کنید.'
              : status === 400 ? 'نام و محل نصب را بررسی کنید.'
              : 'ذخیره تأیید نشد. اتصال و فهرست دستگاه‌ها را پیش از تلاش مجدد بررسی کنید.'}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="refresh-action rounded-xl px-5 text-sm disabled:opacity-60" disabled={save.isPending}>
            {save.isPending ? 'در حال ذخیره…' : device ? 'ذخیره تغییرات' : 'ثبت دستگاه'}
          </button>
          <button type="button" className="panel-shortcut" disabled={save.isPending} onClick={onCancel}>انصراف</button>
        </div>
      </form>
    </dialog>
  )
}

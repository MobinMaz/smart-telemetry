import { useEffect, useRef } from 'react'
import { isAxiosError } from 'axios'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { deleteDevice } from '../services/deviceService'
import type { Device } from '../types/device'

interface DeviceDeleteDialogProps {
  device: Device
  onCancel: () => void
  onDeleted: (device: Device) => void
}

export default function DeviceDeleteDialog({
  device,
  onCancel,
  onDeleted,
}: DeviceDeleteDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const cancelButton = useRef<HTMLButtonElement>(null)
  const client = useQueryClient()

  const remove = useMutation({
    mutationFn: deleteDevice,
    retry: false,
    onSuccess: async () => {
      await client.cancelQueries({ queryKey: ['devices'], exact: true })
      client.setQueryData<Device[]>(['devices'], (list) =>
        list?.filter((item) => item.id !== device.id),
      )
      void client.invalidateQueries({ queryKey: ['devices'], exact: true })
      dialog.current?.close()
      onDeleted(device)
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 404) {
        void client.invalidateQueries({ queryKey: ['devices'], exact: true })
      }
    },
  })

  useEffect(() => {
    const element = dialog.current
    if (!element) return

    element.showModal()
    cancelButton.current?.focus()
    return () => {
      if (element.open) element.close()
    }
  }, [])

  const status = isAxiosError(remove.error) ? remove.error.response?.status : undefined

  return (
    <dialog
      ref={dialog}
      aria-labelledby="device-delete-title"
      aria-describedby="device-delete-prompt device-delete-description"
      aria-busy={remove.isPending}
      onCancel={(event) => {
        event.preventDefault()
        if (!remove.isPending) onCancel()
      }}
      className="device-editor"
    >
      <div className="space-y-5 p-5 sm:p-6">
        <h2 id="device-delete-title" className="text-xl font-bold">
          حذف نرم تابلو
        </h2>

        <p id="device-delete-prompt" className="text-sm leading-7">
          مطمئنید می‌خواهید تابلوی <strong>{device.name}</strong> را از فهرست فعال خارج کنید؟
        </p>

        <p id="device-delete-description" className="rounded-xl bg-[var(--color-surface-secondary)] p-3 text-sm leading-7 text-[var(--color-text-secondary)]">
          اطلاعات قبلی حذف نمی‌شوند، اما وضعیت تابلو آفلاین می‌شود و پیام‌های تلمتری بعدی آن پردازش نمی‌شوند. در حال حاضر بازگردانی تابلو از داخل سایت وجود ندارد.
        </p>

        {remove.isError && (
          <p role="alert" className="text-sm leading-6 text-[var(--color-danger)]">
            {status === 404
              ? 'این تابلو دیگر در فهرست فعال نیست. فهرست به‌روزرسانی شد؛ پنجره را ببندید.'
              : 'حذف انجام نشد. اتصال را بررسی کنید و دوباره تلاش کنید.'}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            ref={cancelButton}
            type="button"
            className="panel-shortcut"
            disabled={remove.isPending}
            onClick={onCancel}
          >
            انصراف
          </button>
          <button
            type="button"
            className="min-h-11 rounded-xl bg-[var(--color-danger)] px-5 text-sm font-bold text-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={remove.isPending || status === 404}
            onClick={() => remove.mutate(device.id)}
          >
            {remove.isPending ? 'در حال حذف…' : 'حذف نرم تابلو'}
          </button>
        </div>
      </div>
    </dialog>
  )
}

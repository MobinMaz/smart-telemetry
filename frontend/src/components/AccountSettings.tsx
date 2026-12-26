import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import api from '../lib/api'
import './AccountSettings.css'

function PasswordField({ name, label }: { name: string; label: string }) {
  const [show, setShow] = useState(false)
  const current = name === 'currentPassword'
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <div className="relative">
        <input id={name} name={name} type={show ? 'text' : 'password'} dir="ltr"
          autoComplete={current ? 'current-password' : 'new-password'}
          minLength={current ? 1 : 15} maxLength={128} required
          aria-describedby={current ? undefined : 'password-help'} />
        <button type="button" className="account-reveal" aria-controls={name}
          aria-label={`${show ? 'پنهان کردن' : 'نمایش'} ${label}`}
          onClick={() => setShow(!show)}>
          {show ? 'پنهان کردن' : 'نمایش'}
        </button>
      </div>
    </div>
  )
}

export default function AccountSettings() {
  const [editing, setEditing] = useState(false)
  const [password, setPassword] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const profile = useQuery({
    queryKey: ['account'],
    queryFn: async () => (await api.get<{ username: string }>('/auth/account')).data,
    retry: false,
  })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const data = new FormData(form)
    const username = String(data.get('username')).trim()
    const currentPassword = String(data.get('currentPassword'))
    const newPassword = password ? String(data.get('newPassword')) : undefined

    function invalid(field: string, message: string) {
      setError(message)
      form.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus()
    }

    if (!/^[\p{L}\p{N}_.-]{3,64}$/u.test(username)) {
      return invalid('username', 'نام کاربری باید ۳ تا ۶۴ نویسه و بدون فاصله باشد.')
    }
    if (!password && username === profile.data?.username) {
      return invalid('username', 'نام جدید وارد کنید یا گزینه تغییر رمز را انتخاب کنید.')
    }
    if (password && (!newPassword || newPassword.trim().length < 15 || [...newPassword].length < 15)) {
      return invalid('newPassword', 'رمز جدید باید حداقل ۱۵ نویسه داشته باشد.')
    }
    if (newPassword === currentPassword) {
      return invalid('newPassword', 'رمز جدید باید با رمز فعلی متفاوت باشد.')
    }
    if (password && newPassword !== data.get('repeatPassword')) {
      return invalid('repeatPassword', 'تکرار رمز با رمز جدید مطابقت ندارد.')
    }

    setError('')
    setPending(true)
    try {
      await api.patch('/auth/account', { username, currentPassword, newPassword })
      sessionStorage.setItem('account-updated', '1')
      const channel = new BroadcastChannel('panel-session')
      channel.postMessage('logout')
      channel.close()
      window.location.replace('/login')
    } catch (reason) {
      const status = isAxiosError(reason) ? reason.response?.status : undefined
      setError(status === 403 ? 'رمز فعلی درست نیست.'
        : status === 429 ? 'تعداد تلاش‌ها زیاد است. یک دقیقه دیگر دوباره امتحان کنید.'
        : status === 400 ? 'نام کاربری یا رمز جدید را بررسی کنید.'
        : 'ذخیره تغییرات تأیید نشد. اتصال به سرور را بررسی کنید.')
      setPending(false)
    }
  }

  return (
    <section className="account-settings rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <span className="account-shield" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2 3 6v5q0 7 9 11 9-4 9-11V6Z M8 12l3 3 5-6" />
          </svg>
        </span>
        <div className="min-w-0 flex-1 basis-36">
          <h3 className="font-bold">حساب مدیر</h3>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {profile.isPending ? 'دریافت نام کاربری…' : profile.data
              ? <>نام کاربری فعلی: <bdi className="font-bold">{profile.data.username}</bdi></>
              : 'دریافت حساب ناموفق بود.'}
          </p>
        </div>
        {profile.data && !editing && (
          <button type="button" className="panel-shortcut w-full justify-center sm:w-auto" onClick={() => setEditing(true)}>
            تغییر نام کاربری و رمز عبور
          </button>
        )}
        {profile.isError && <button className="panel-shortcut" onClick={() => void profile.refetch()}>تلاش مجدد</button>}
      </div>
      {editing && profile.data && (
        <form className="mt-5 border-t border-[var(--color-border)] pt-5" onSubmit={submit}>
          <fieldset disabled={pending} className="grid min-w-0 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="account-name">نام کاربری</label>
              <input name="username" id="account-name" dir="auto" autoComplete="username"
                required minLength={3} maxLength={64} defaultValue={profile.data.username}
                aria-describedby="account-help" spellCheck={false} />
              <p id="account-help">۳ تا ۶۴ نویسه شامل حروف، اعداد، نقطه، خط تیره و زیرخط</p>
            </div>
            <PasswordField name="currentPassword" label="رمز عبور فعلی" />
            <label className="account-choice sm:col-span-2">
              <input type="checkbox" checked={password} onChange={(event) => {
                setPassword(event.target.checked)
                setError('')
              }} />
              تغییر رمز عبور
            </label>
            {password && (
              <>
                <PasswordField name="newPassword" label="رمز عبور جدید" />
                <PasswordField name="repeatPassword" label="تکرار رمز عبور جدید" />
                <p id="password-help" className="sm:col-span-2">یک رمز متفاوت و اختصاصی با ۱۵ تا ۱۲۸ نویسه انتخاب کنید.</p>
              </>
            )}
          </fieldset>
          <p className="my-4 text-sm leading-7 text-[var(--color-text-secondary)]">
            با ذخیره تغییرات، همه نشست‌ها بسته می‌شوند و باید دوباره وارد شوید.
          </p>
          {error && <p role="alert" className="mb-4 text-sm text-[var(--color-danger)]">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="refresh-action rounded-xl px-5 text-sm" disabled={pending}>
              {pending ? 'در حال ذخیره…' : 'ذخیره و ورود مجدد'}
            </button>
            <button type="button" className="panel-shortcut" disabled={pending}
              onClick={() => { setEditing(false); setPassword(false); setError('') }}>
              انصراف
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

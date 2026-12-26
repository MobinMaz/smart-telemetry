import { useEffect, useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import ThemeToggle from '../components/layout/ThemeToggle'
import companyLogo from '../assets/brand/photo_31369757503_x.jpg'
import api from '../lib/api'
import './LoginPage.css'

export default function LoginPage() {
  const client = useQueryClient()
  const [updated] = useState(() => sessionStorage.getItem('account-updated') === '1')
  useEffect(() => { sessionStorage.removeItem('account-updated') }, [])
  const [visible, setVisible] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      await api.post('/auth/login', {
        username: String(form.get('username')).trim(),
        password: form.get('password'),
      })
      const session = await api.get<{ expiresAt: number }>('/auth/session')
      client.removeQueries({ predicate: (query) => query.queryKey[0] !== 'session' })
      client.setQueryData(['session'], session.data.expiresAt)
    } catch (reason) {
      const status = isAxiosError(reason) ? reason.response?.status : undefined
      setError(status === 401 ? 'نام کاربری یا رمز عبور درست نیست.'
        : status === 429 ? 'تعداد تلاش‌ها زیاد است. یک دقیقه دیگر دوباره امتحان کنید.'
        : status === 503 ? 'حساب مدیر روی سرور آماده نیست. تنظیمات حساب را بررسی کنید.'
        : 'ورود تأیید نشد. اتصال به سرور و تنظیمات مرورگر را بررسی کنید.')
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-shell">
        <section className="login-brand">
          <div className="login-seal">
            <img src={companyLogo} alt="لوگوی داده‌محوران" />
          </div>
          <div>
            <h2>داده‌محوران <bdi>AI</bdi></h2>
            <p>سامانه پایش تابلوهای برق</p>
          </div>
          <svg aria-hidden="true" viewBox="0 0 480 126" fill="none" stroke="currentColor">
            <path d="M0 64h70l27-27h80l27 27h72l27-27h80l27 27h70M0 88h82l27-27h57l27 27h94l27-27h57l27 27h82" />
            <path d="M0 110h140l41-41h28l19-43 24 72 16-38h34l50 50h128" strokeWidth="2" />
            <circle cx="97" cy="37" r="4" /><circle cx="383" cy="37" r="4" />
          </svg>
        </section>

        <section className="login-form">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-[var(--color-text-secondary)]">دسترسی مدیر</span>
            <ThemeToggle />
          </div>
          <h1>ورود به سامانه</h1>
          {updated && (
            <p role="status" className="text-sm leading-6 text-[var(--color-success)]">
              اطلاعات حساب ذخیره شد. با مشخصات جدید وارد شوید.
            </p>
          )}
          <form onSubmit={submit} aria-busy={pending}>
            <label htmlFor="username">نام کاربری</label>
            <input id="username" name="username" dir="auto" autoComplete="username"
              autoCapitalize="none" spellCheck={false} required maxLength={64} />
            <label htmlFor="password">رمز عبور</label>
            <div className="relative">
              <input id="password" name="password" dir="ltr" type={visible ? 'text' : 'password'}
                autoComplete="current-password" required maxLength={128} />
              <button type="button" className="login-show" aria-label={visible ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'} aria-controls="password"
                onClick={() => setVisible(!visible)}>
                {visible ? 'پنهان کردن' : 'نمایش'}
              </button>
            </div>
            {error && <p role="alert" className="mt-4 text-sm text-[var(--color-danger)]">{error}</p>}
            <button type="submit" className="login-submit" disabled={pending}>
              {pending ? 'در حال بررسی…' : 'ورود به سامانه ←'}
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}

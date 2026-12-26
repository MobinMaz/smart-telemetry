import { useState } from 'react'
import { Link } from 'react-router-dom'
import companyLogo from '../assets/brand/photo_31369757503_x.jpg'
import './NotFoundPage.css'

function CircuitMark() {
  return (
    <svg className="missing-mark" viewBox="0 0 1000 324" aria-hidden="true">
      <defs>
        <linearGradient id="digit-face" x2="0" y2="1">
          <stop stopColor="var(--digit-top)" />
          <stop offset="1" stopColor="var(--digit-base)" />
        </linearGradient>
        <path id="digit-four" d="M92 0h46v126h30v38h-30v46H95v-46H0v-36L92 0ZM95 57l-49 69h49Z" fillRule="evenodd" />
        <path id="traces" d="M0 74h105l44 44h67l28 28h135 M0 162h382 M0 250h105l44-44h67l28-28h135 M0 110h86l35 35h66 M0 214h86l35-35h66 M68 42h64l42 42h76 M68 282h64l42-42h76" />
        <g id="contacts">
          <circle cx="187" cy="145" r="4" /><circle cx="187" cy="179" r="4" />
          <circle cx="250" cy="84" r="4" /><circle cx="250" cy="240" r="4" />
          <circle cx="68" cy="42" r="3" /><circle cx="68" cy="282" r="3" />
        </g>
        <g id="feed">
          <use href="#traces" stroke="currentColor" opacity=".27" />
          <use href="#traces" className="missing-charge" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <use href="#contacts" fill="var(--board)" stroke="currentColor" strokeWidth="2" />
        </g>
        <g id="four">
          <use href="#digit-four" y="9" fill="var(--digit-edge)" />
          <use href="#digit-four" fill="url(#digit-face)" stroke="var(--digit-top)" strokeWidth="2" />
        </g>
        <clipPath id="logo-window"><circle cx="500" cy="162" r="86" /></clipPath>
      </defs>
      <g fill="none">
        <use href="#feed" />
        <use href="#feed" transform="translate(1000 0) scale(-1 1)" />
      </g>
      <use className="missing-four" href="#four" x="195" y="53" />
      <use className="missing-four" href="#four" x="637" y="53" />
      <g fill="none" stroke="currentColor">
        <circle cx="500" cy="162" r="129" opacity=".35" strokeDasharray="1 7.106" strokeWidth="8" />
        <circle cx="500" cy="162" r="118" fill="var(--board)" strokeOpacity=".4" />
        <circle className="missing-rotor" cx="500" cy="162" r="118" strokeWidth="5" strokeDasharray="127 58.35" />
        <circle className="missing-rotor inner" cx="500" cy="162" r="103" strokeWidth="2" strokeDasharray="42 12" />
        <circle cx="500" cy="162" r="92" strokeWidth="7" strokeOpacity=".23" />
      </g>
      <image href={companyLogo} x="414" y="76" width="172" height="172"
        preserveAspectRatio="xMidYMid slice" clipPath="url(#logo-window)" />
    </svg>
  )
}

export default function NotFoundPage() {
  const [replay, setReplay] = useState(0)

  return (
    <main className="missing-page">
      <div className="missing-content">
        <p className="missing-brand">داده‌محوران AI</p>
        <CircuitMark key={replay} />
        <h1><span className="sr-only">خطای ۴۰۴؛ </span>صفحه پیدا نشد</h1>
        <p className="missing-copy">ممکن است نشانی اشتباه باشد یا صفحه جابه‌جا شده باشد.</p>
        <nav className="missing-links" aria-label="مسیرهای بازگشت">
          <Link to="/">
            بازگشت به داشبورد
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12h18m-7-7 7 7-7 7" />
            </svg>
          </Link>
          <Link to="/devices">تابلوهای برق</Link>
        </nav>
        <button type="button" className="missing-replay" onClick={() => setReplay((n) => n + 1)}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
          </svg>
          پخش دوباره انیمیشن
        </button>
      </div>
    </main>
  )
}

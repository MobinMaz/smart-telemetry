import { useLayoutEffect, useRef } from 'react'
import { useTheme } from '../../app/providers/useTheme'
import './ThemeToggle.css'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'
  const previous = useRef(theme)
  const ring = useRef<HTMLSpanElement>(null)
  const pulse = useRef<SVGPathElement>(null)

  useLayoutEffect(() => {
    if (previous.current === theme) return
    previous.current = theme
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const flash = pulse.current?.animate([
      { strokeDashoffset: '22', opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { opacity: 1, offset: 0.75 },
      { strokeDashoffset: '-112', opacity: 0 },
    ], { duration: 640, easing: 'ease-in-out', direction: dark ? 'normal' : 'reverse' })
    const arc = ring.current?.animate([
      { transform: 'scale(1)', opacity: 0 },
      { transform: 'scale(1.02, 1.06)', opacity: 0.85, offset: 0.55 },
      { transform: 'scale(1.16, 1.4)', opacity: 0 },
    ], { duration: 640 })
    return () => {
      flash?.cancel()
      arc?.cancel()
    }
  }, [theme, dark])

  return (
    <button type="button" className="grid-switch" role="switch" aria-checked={dark}
      aria-label="حالت تاریک" title={dark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
      onClick={toggleTheme}>
      <span ref={ring} className="grid-switch-ring" aria-hidden="true" />
      <span className="grid-switch-sky" aria-hidden="true" dir="ltr">
        <svg className="grid-switch-stars" viewBox="0 0 104 42" fill="#d5faff">
          <path d="M12 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM47 6l.8 2.4L50 9l-2.2.7L47 12l-.7-2.3L44 9l2.3-.6Z" />
          <circle cx="23" cy="8" r="1" /><circle cx="54" cy="16" r="1" />
          <circle cx="19" cy="20" r=".9" />
        </svg>
        <svg className="grid-switch-lines" viewBox="0 0 104 42" fill="none" stroke="currentColor"
          strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round">
          <path d="M0 39l17-8 22 6 22-4 23-5 20 9v6H0Z" fill="currentColor" opacity=".22" />
          <path d="M26 42l6-19-2-7 4-9 4 9-2 7 6 19M30 30l9 1-7-8h4l-6 7 10 9H28l10-9M30 16h8l-6 7m4 0-6-7M25 15l6-3m-6 3h18l-6-3M22 22l8-3m-8 3h24l-8-3" />
          <path d="M64 42l5-16-1-5 3-8 3 8-1 5 5 16M68 21h6l-5 5h4l-5-5M66 35l7-9m-4 0 7 9H66M64 20h14m-16 6h18" />
          <path d="M-1 19Q12 26 25 15M43 15Q52 24 64 20M78 20Q92 27 105 13M-1 25Q12 31 22 22M46 22Q54 28 62 26M80 26Q93 32 105 19" />
          <path ref={pulse} opacity="0" pathLength="110" strokeDasharray="22 116" strokeWidth="2.6"
            stroke={dark ? '#83ffff' : '#fff9cb'}
            d="M-1 19Q12 26 25 15H43Q52 24 64 20H78Q92 27 105 13" />
        </svg>
        <span className="grid-switch-knob">
          <svg className="grid-switch-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="12" r="4.3" fill="currentColor" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
          </svg>
          <svg className="grid-switch-moon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11ZM17 2l1.2 3.8L22 7l-3.8 1.2L17 12l-1.2-3.8L12 7l3.8-1.2Z" />
          </svg>
        </span>
      </span>
    </button>
  )
}

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { type Dict, type Lang, ayah, toCyrillic } from './i18n'
import { Star } from './icons'

/* ---------------- Time: the visitor's own clock and date ---------------- */

const pad = (n: number) => String(n).padStart(2, '0')

/** The current local time as HH:MM, ticking over on the minute. */
export function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let t = 0
    const tick = () => {
      setNow(new Date())
      t = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50)
    }
    t = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50)
    return () => clearTimeout(t)
  }, [])
  return now
}

export const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

const UZ_DAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']
const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']

/** The lock screen's date line, as the app writes it ("Payshanba, 15 oktabr"). */
export function lockDate(lang: Lang, d: Date) {
  if (lang === 'uz' || lang === 'uzc') {
    const s = `${UZ_DAYS[d.getDay()]}, ${d.getDate()} ${UZ_MONTHS[d.getMonth()]}`
    return lang === 'uzc' ? toCyrillic(s) : s
  }
  const s = new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(d)
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/* ---------------- The device ---------------- */

/** A near-black phone around one or more screens; its width comes from --pw. */
export function Device({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className ? `phone ${className}` : 'phone'}>
      <div className="phone-screen">{children}</div>
    </div>
  )
}

/* ---------------- Screens ---------------- */

/* ---------------- Images ---------------- */

/** Each phone image in /img has -320 and -480 copies beside the original (640 px screenshots,
    600 px wallpapers); the phones show them 130–310 CSS px wide, so most screens need far less
    than the original. */
export function srcSet(src: string, full: number) {
  const base = src.replace(/\.webp$/, '')
  return `${base}-320.webp 320w, ${base}-480.webp 480w, ${src} ${full}w`
}

/** How wide a phone screen is drawn (CSS px), by where the phone sits; see --pw in index.css. */
export const SIZES = {
  hero: '(min-width: 720px) 312px, 240px',
  tile: '(min-width: 720px) 270px, 250px',
  pair: '(min-width: 720px) 270px, 140px',
  card: '(min-width: 720px) 200px, 160px',
}

export type Wall = 'dawn' | 'morning' | 'night'
export const WALLS: Wall[] = ['dawn', 'morning', 'night']
export const LOCK_AYAHS = ['94:5', '2:152', '13:28', '2:153']

export type Platform = 'android' | 'iphone'

/** "SHARH" -> "Sharh", as the iPhone widget writes the surah (shortReference). */
const titleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase()

/**
 * The app's lock-screen renderer: wallpaper, shade, date, clock, Arabic, gold rule, translation, reference.
 * On iPhone an app cannot change the wallpaper, so the ayah is the app's lock screen widget under the clock
 * (NoorainWidget, accessoryRectangular): a mark and the reference, then two lines of the translation.
 */
export function LockScreen({ lang, wall, ayahKey, date, time, eager, sizes = SIZES.tile, platform = 'android' }: { lang: Lang; wall: Wall; ayahKey: string; date: string; time: string; eager?: boolean; sizes?: string; platform?: Platform }) {
  const a = ayah(lang, ayahKey)
  // A new wallpaper fades in over the one it replaces.
  const shown = useRef(wall)
  const [under, setUnder] = useState<Wall | null>(null)
  useEffect(() => {
    if (shown.current !== wall) {
      setUnder(shown.current)
      shown.current = wall
    }
  }, [wall])
  return (
    <div className={platform === 'iphone' ? 'lock lock-iphone' : 'lock'}>
      {under && <img className="lock-wall" src={`/img/wall-${under}.webp`} srcSet={srcSet(`/img/wall-${under}.webp`, 600)} sizes={sizes} alt="" decoding="async" />}
      <img
        key={wall}
        className={under ? 'lock-wall lock-wall-in' : 'lock-wall'}
        src={`/img/wall-${wall}.webp`}
        srcSet={srcSet(`/img/wall-${wall}.webp`, 600)}
        sizes={sizes}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
      <div className="lock-shade" />
      <div className="lock-date">{date}</div>
      <div className="clock">{time}</div>
      {platform === 'iphone' ? (
        <div className="lock-widget" key={ayahKey}>
          <p className="lock-widget-ref">
            <Star className="lock-widget-mark" />
            {titleCase(a.ref.split(' · ')[0])} {ayahKey}
          </p>
          <p className="lock-widget-tr">{a.tr}</p>
        </div>
      ) : (
        <div className="lock-verse" key={ayahKey}>
          <p className="lock-ar" lang="ar" dir="rtl">
            {a.ar}
          </p>
          <div className="lock-rule" aria-hidden="true">
            <span />
            <Star className="lock-star" />
            <span />
          </div>
          <p className="lock-tr">{a.tr}</p>
          <p className="lock-ref">{a.ref}</p>
        </div>
      )}
      {platform === 'iphone' && (
        <div className="lock-quick" aria-hidden="true">
          <span>
            <svg viewBox="0 0 24 24">
              <path d="M8 3h8v3l-2 4v10a2 2 0 0 1-4 0V10L8 6z" />
              <path d="M12 13v2" />
            </svg>
          </span>
          <span>
            <svg viewBox="0 0 24 24">
              <path d="M4 8h3l2-2.5h6L17 8h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          </span>
        </div>
      )}
    </div>
  )
}

export function StatusBar({ time, tone = 'green' }: { time: string; tone?: 'green' | 'night' }) {
  return (
    <div className={`statusbar statusbar-${tone}`}>
      <span>{time}</span>
      <svg viewBox="0 0 46 12" aria-hidden="true">
        <path d="M1.2 4.6a9.6 9.6 0 0 1 12.6 0M3.6 7.2a6 6 0 0 1 7.8 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="7.5" cy="9.9" r="1.3" fill="currentColor" />
        <rect x="17" y="7" width="2" height="4" rx=".5" fill="currentColor" />
        <rect x="20.5" y="5" width="2" height="6" rx=".5" fill="currentColor" />
        <rect x="24" y="3" width="2" height="8" rx=".5" fill="currentColor" />
        <rect x="31" y="2" width="12" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.1" />
        <rect x="32.6" y="3.6" width="8.8" height="4.8" rx="1" fill="currentColor" />
        <rect x="43.6" y="4.5" width="1.4" height="3" rx=".6" fill="currentColor" />
      </svg>
    </div>
  )
}

/** A real app screenshot (status bar cropped off) under a drawn status bar showing the live time. */
export function AppShot({ src, time, alt, tone = 'night', sizes = SIZES.tile }: { src: string; time: string; alt: string; tone?: 'green' | 'night'; sizes?: string }) {
  return (
    <div className={`appshot appshot-${tone}`}>
      <StatusBar time={time} tone={tone} />
      <img src={src} srcSet={srcSet(src, 640)} sizes={sizes} alt={alt} loading="lazy" decoding="async" width={640} height={1364} />
    </div>
  )
}

/* Al-Fatiha 1:2–1:5, word by word. */
const FATIHA: { w: string; end?: string }[] = [
  { w: 'ٱلْحَمْدُ' }, { w: 'لِلَّهِ' }, { w: 'رَبِّ' }, { w: 'ٱلْعَٰلَمِينَ', end: '٢' },
  { w: 'ٱلرَّحْمَٰنِ' }, { w: 'ٱلرَّحِيمِ', end: '٣' },
  { w: 'مَٰلِكِ' }, { w: 'يَوْمِ' }, { w: 'ٱلدِّينِ', end: '٤' },
  { w: 'إِيَّاكَ' }, { w: 'نَعْبُدُ' }, { w: 'وَإِيَّاكَ' }, { w: 'نَسْتَعِينُ', end: '٥' },
]
const SLIP = 10 // «نَعْبُدُ» is the sample harakat slip

export const FATIHA_WORDS = FATIHA.length

/** The recitation check, drawn in the app's own components: n words have been "recited" so far. */
export function RecitationDemo({ read, dict, time }: { read: number; dict: Dict; time: string }) {
  const n = Math.max(0, Math.min(FATIHA.length, read))
  const done = n >= FATIHA.length
  const correct = Math.max(0, n - (n > SLIP ? 1 : 0))
  return (
    <div className="recite">
      <StatusBar time={time} />
      <div className="recite-band">
        <p className="recite-title">{dict.phone.reciteTitle}</p>
        <p className="recite-sub">{dict.phone.reciteSub}</p>
      </div>
      <div className="recite-body">
        <div className="recite-card">
          <div className="recite-card-top">
            <span className="recite-ref">1:2–5</span>
            <span className="recite-sample">{dict.phone.sample}</span>
          </div>
          <p className="recite-ar" lang="ar" dir="rtl">
            {FATIHA.map((x, i) => {
              const state = i < n ? (i === SLIP ? 'harakat' : 'ok') : i === n ? 'now' : 'wait'
              return (
                <span key={i}>
                  <span className={`w w-${state}`}>{x.w}</span>
                  {x.end && (
                    <span className="ayah-end" aria-hidden="true">
                      {'۝' + x.end}
                    </span>
                  )}{' '}
                </span>
              )
            })}
          </p>
        </div>
        <div className="recite-legend">
          <span>
            <i className="dot dot-ok" />
            {dict.phone.correct} <b>{correct}</b>
          </span>
          <span>
            <i className="dot dot-harakat" />
            {dict.phone.harakat} <b>{n > SLIP ? 1 : 0}</b>
          </span>
        </div>
        <div className="recite-spacer" />
        <div className={done ? 'mic' : 'mic live'}>
          <Star className="mic-frame" />
          <span className="mic-core">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z" fill="currentColor" />
            </svg>
          </span>
        </div>
        <p className="mic-label">{done ? ' ' : `${dict.phone.listening}…`}</p>
      </div>
    </div>
  )
}

/** Plays the recitation sample through once while `playing`, a word every 420 ms. */
export function useReading(playing: boolean) {
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [n, setN] = useState(still ? FATIHA_WORDS : 0)
  useEffect(() => {
    if (still) return
    if (!playing) return
    setN(0)
    let i = 0
    const t = window.setInterval(() => {
      i += 1
      setN(i)
      if (i >= FATIHA_WORDS) clearInterval(t)
    }, 420)
    return () => clearInterval(t)
  }, [playing, still])
  return n
}

/* ---------------- Home screen with the app's Android widgets (widget_ayah / widget_continue / widget_recite) ---------------- */

/**
 * The three Android widgets as the app draws them (night colours, 26 dp corners), on a home screen:
 * the ayah of the hour with listen and save, "continue" with the read-today tick, and recite.
 * Each widget pops in one after another when the tile comes into view (.hs-in on the parent).
 */
export function HomeScreen({ lang, dict, time }: { lang: Lang; dict: Dict; time: string }) {
  // A short ayah, whole: Quran text is never cut to fit (the app's widget drops the Arabic before it would cut it).
  const a = ayah(lang, '94:5')
  const place = ayah(lang, '2:153')
  return (
    <div className="hs">
      <img className="lock-wall" src="/img/wall-morning.webp" srcSet={srcSet('/img/wall-morning.webp', 600)} sizes={SIZES.tile} alt="" loading="lazy" decoding="async" />
      <div className="hs-shade" />
      <div className="hs-status">
        <span>{time}</span>
      </div>
      <div className="hs-widgets">
        <div className="hs-w hs-ayah">
          <p className="hs-ar" lang="ar" dir="rtl">
            {a.ar}
          </p>
          <p className="hs-tr">{a.tr}</p>
          <div className="hs-foot">
            <span className="hs-ref">{titleCase(a.ref.split(' · ')[0])} 94:5</span>
            <span className="hs-btn">
              <svg viewBox="0 0 24 24">
                <path d="M8 5.5v13l10.5-6.5z" />
              </svg>
            </span>
            <span className="hs-btn">
              <svg viewBox="0 0 24 24" className="hs-line">
                <path d="M7 4h10v16l-5-3.6L7 20z" />
              </svg>
            </span>
          </div>
        </div>
        <div className="hs-w hs-continue">
          <p className="hs-title">
            <svg viewBox="0 0 24 24" className="hs-check">
              <path d="M5 12.5l4.2 4.2L19 7" />
            </svg>
            {dict.widgets.readToday}
          </p>
          <p className="hs-place">
            {titleCase(place.ref.split(' · ')[0])} 2:153
          </p>
        </div>
        <div className="hs-w hs-recite">
          <svg viewBox="0 0 24 24" className="hs-mic">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
          </svg>
          <p className="hs-title">{dict.widgets.recite}</p>
        </div>
      </div>
      <div className="hs-dock" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}

/* ---------------- My days: the month calendar and a break (MyDays) ---------------- */

/** December 2026 (it starts on a Tuesday): read days filled, a two-day break hatched, today ringed. Sample data. */
export function DaysScreen({ dict, time }: { dict: Dict; time: string }) {
  const d = dict.daysShot
  const read = new Set([1, 2, 3, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18])
  const pause = new Set([10, 11])
  const today = 19
  return (
    <div className="appshot appshot-night days">
      <StatusBar time={time} tone="night" />
      <div className="days-body">
        <div className="days-head">
          <span className="days-month">{d.month}</span>
          <span className="days-count">{d.count}</span>
        </div>
        <div className="days-grid">
          {d.week.map((w, i) => (
            <b key={`w${i}`}>{w}</b>
          ))}
          <span />
          {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => (
            <span key={n} className={read.has(n) ? 'd-read' : pause.has(n) ? 'd-pause' : n === today ? 'd-today' : n > today ? 'd-later' : ''}>
              {n}
            </span>
          ))}
        </div>
        <div className="days-goal">
          <span className="days-goal-row">
            <strong>{d.goal}</strong>
            <small>{d.goalNote}</small>
          </span>
          <span className="days-bar">
            <i />
          </span>
        </div>
        <div className="days-pause">
          <span className="days-pause-ic">
            <svg viewBox="0 0 24 24">
              <path d="M9 6v12M15 6v12" />
            </svg>
          </span>
          <span>
            <strong>{d.pause}</strong>
            <small>{d.pauseNote}</small>
          </span>
        </div>
      </div>
    </div>
  )
}

/* ---------------- The Aa reading view: large Arabic and translation on a paper page ---------------- */

export function ReaderScreen({ lang, time }: { lang: Lang; time: string }) {
  const a = ayah(lang, '94:5')
  return (
    <div className="appshot reader">
      <StatusBar time={time} tone="green" />
      <div className="reader-bar">
        <span className="reader-aa">Aa</span>
        <span className="reader-papers">
          <i className="rp-paper" />
          <i className="rp-white" />
          <i className="rp-night" />
        </span>
      </div>
      <div className="reader-page">
        <p className="reader-ar" lang="ar" dir="rtl">
          {a.ar}
          {'\u00a0'}
          <span className="reader-end" aria-hidden="true">
            ۝٥
          </span>
        </p>
        <p className="reader-tr">{a.tr}</p>
        <p className="reader-ref">{a.ref}</p>
      </div>
    </div>
  )
}

/** The iPhone lock screen widget enlarged beside the phone, with the whole translation. */
export function WidgetZoom({ lang, ayahKey }: { lang: Lang; ayahKey: string }) {
  const a = ayah(lang, ayahKey)
  return (
    <div className="lock-zoom" key={ayahKey} aria-hidden="true">
      <p className="lock-widget-ref">
        <Star className="lock-widget-mark" />
        {titleCase(a.ref.split(' · ')[0])} {ayahKey}
      </p>
      <p className="lock-zoom-tr">{a.tr}</p>
    </div>
  )
}

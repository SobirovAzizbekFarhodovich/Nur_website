import { type CSSProperties, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { DICTS, LANGS, TELEGRAM_URL, type Dict, type Lang, type LightId, ayah, useLang } from './i18n'
import { LEGAL, LEGAL_IDS, type LegalId } from './legal'
import { CONTACT_EMAIL } from './contact'
import { type Page, parsePath, pathFor } from './routes'
import { applyHead, headFor } from './seo'
import { AppShot, DaysScreen, WidgetZoom, Device, HomeScreen, LOCK_AYAHS, LockScreen, type Platform, ReaderScreen, RecitationDemo, SIZES, WALLS, type Wall, hhmm, lockDate, useClock, useReading } from './Phone'
import { AskBox, LiveChat, useAsk } from './Ask'
import { ArrowDown, ArrowLeft, IconMic, IconRefresh, IconSparkles, IconWallpaper, Star, TelegramIcon } from './icons'

export default function App() {
  const [route] = useState(() => parsePath(location.pathname))
  const [lang, setLang] = useLang(route.lang)
  const { page } = route

  useEffect(() => {
    applyHead(headFor(lang, page))
    // Keep the address on the page's own URL for this language (/ru/privacy, not
    // /privacy?lang=ru), so it can be shared and matches the canonical link.
    if (page === 'not-found') return
    const want = pathFor(lang, page)
    if (location.pathname !== want || location.search) history.replaceState(history.state, '', want + location.hash)
  }, [lang, page])

  // A shared link to a section (/#savollar): the browser looked for the anchor before React
  // had drawn it, so jump there once the page exists.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return <Site lang={lang} setLang={setLang} page={page} />
}

/** The whole page for a language and route; also what the build pre-renders. */
export function Site({ lang, setLang, page }: { lang: Lang; setLang: (l: Lang) => void; page: Page }) {
  const dict = DICTS[lang]
  return (
    <>
      <a className="skip" href="#main">
        {dict.skip}
      </a>
      {page === 'home' ? (
        <Landing lang={lang} setLang={setLang} dict={dict} />
      ) : page === 'not-found' ? (
        <NotFound lang={lang} setLang={setLang} dict={dict} />
      ) : (
        <LegalPage id={page} lang={lang} setLang={setLang} dict={dict} />
      )}
    </>
  )
}

/* ---------------- Navigation: a floating glass pill ---------------- */

function Brand({ href, light }: { href: string; light?: boolean }) {
  return (
    <a className="brand" href={href} aria-label="Noorain">
      <img src={light ? '/brand/mark-light.svg' : '/brand/mark-dark.svg'} alt="" width={30} height={30} />
      <span>Noorain</span>
    </a>
  )
}

/** Links to the same page in each language: they work without JavaScript and let search
    engines find every version; with JavaScript the language changes in place. */
function LangSwitch({ lang, setLang, label, page }: { lang: Lang; setLang: (l: Lang) => void; label: string; page: Page }) {
  const go = (e: MouseEvent, l: Lang) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    setLang(l)
  }
  return (
    <nav className="langs" aria-label={label}>
      {LANGS.map((l) => (
        <a
          key={l.id}
          href={pathFor(l.id, page === 'not-found' ? 'home' : page)}
          hrefLang={l.html}
          lang={l.html}
          aria-current={l.id === lang ? 'true' : undefined}
          title={l.name}
          onClick={(e) => go(e, l.id)}
        >
          {l.short}
        </a>
      ))}
    </nav>
  )
}

const lightOf = (dict: Dict, id: LightId) => dict.lights.find((l) => l.id === id)!

function Header({ lang, setLang, dict, page }: { lang: Lang; setLang: (l: Lang) => void; dict: Dict; page: Page }) {
  const links = page === 'home'
  return (
    <header className="nav">
      <div className="nav-pill">
        <Brand href={pathFor(lang, 'home')} />
        {links && (
          <nav className="nav-links" aria-label={dict.nav.sections}>
            <a href="#yordamchi">{lightOf(dict, 'ai').tab}</a>
            <a href="#oyat">{lightOf(dict, 'lock').tab}</a>
            <a href="#tilovat">{lightOf(dict, 'recite').tab}</a>
            <a href="#imkoniyatlar">{dict.nav.features}</a>
            <a href="#savollar">{dict.nav.faq}</a>
          </nav>
        )}
        <div className="nav-right">
          <LangSwitch lang={lang} setLang={setLang} label={dict.nav.language} page={page} />
          <a className="nav-tg" href={TELEGRAM_URL} target="_blank" rel="noopener" aria-label={dict.cta}>
            <TelegramIcon className="ic" />
            <span>{dict.nav.telegram}</span>
          </a>
        </div>
      </div>
    </header>
  )
}

function TelegramButton({ label, big }: { label: string; big?: boolean }) {
  return (
    <a className={big ? 'btn btn-big' : 'btn'} href={TELEGRAM_URL} target="_blank" rel="noopener">
      <TelegramIcon className="ic" />
      <span>{label}</span>
    </a>
  )
}

/** True once the element has come into view; used to start a demo only when it can be seen. */
function useSeen<T extends Element>(threshold = 0.35) {
  const ref = useRef<T | null>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, seen] as const
}

/* ---------------- Landing ---------------- */

function Landing({ lang, setLang, dict }: { lang: Lang; setLang: (l: Lang) => void; dict: Dict }) {
  const now = useClock()
  const time = hhmm(now)
  const date = lockDate(lang, now)
  const { state: chat, ask } = useAsk(lang)

  return (
    <div className="landing">
      <Header lang={lang} setLang={setLang} dict={dict} page="home" />
      <main id="main">
        <Hero dict={dict} lang={lang} time={time} date={date} />
        <Manifest dict={dict} lang={lang} />
        <Facts dict={dict} />
        <DayScene dict={dict} lang={lang} date={date} />
        <AiTile dict={dict} time={time} chat={chat} ask={ask} />
        <LockTile dict={dict} lang={lang} time={time} date={date} />
        <WidgetTile dict={dict} lang={lang} time={time} />
        <ReciteTile dict={dict} time={time} />
        <Highlights dict={dict} lang={lang} time={time} date={date} />
        <Trust dict={dict} />
        <section className="faq" id="savollar" aria-labelledby="faq-h">
          <h2 id="faq-h" className="section-title">
            {dict.faqTitle}
          </h2>
          <div className="faq-list">
            {dict.faq.map((f) => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <span className="plus" aria-hidden="true" />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="close" aria-labelledby="close-h">
          <div className="close-inner">
            <img src="/brand/mark-dark.svg" alt="" width={72} height={72} className="close-mark" />
            <h2 id="close-h">{dict.close.title}</h2>
            <p className="lede">{dict.close.body}</p>
            <TelegramButton label={dict.cta} big />
            <p className="note">{dict.note}</p>
          </div>
        </section>
      </main>
      <Footer dict={dict} lang={lang} />
    </div>
  )
}

/* ---------------- Hero: three phones under one promise ---------------- */

function Hero({ dict, lang, time, date }: { dict: Dict; lang: Lang; time: string; date: string }) {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero-copy">
        <h1 id="hero-h">{dict.hero.title}</h1>
        <p className="hero-lede">{dict.hero.lede}</p>
        <div className="hero-actions">
          <TelegramButton label={dict.cta} />
          <a className="link-arrow" href="#yordamchi">
            {dict.hero.features}
            <ArrowDown className="ic" />
          </a>
        </div>
        <p className="hero-note">{dict.note}</p>
        {/* Phones show one device; the three features are one tap away instead. */}
        <nav className="hero-pills" aria-label={dict.hero.lightsLabel}>
          <a href="#yordamchi">
            <IconSparkles className="ic" />
            {lightOf(dict, 'ai').tab}
          </a>
          <a href="#oyat">
            <IconWallpaper className="ic" />
            {lightOf(dict, 'lock').tab}
          </a>
          <a href="#tilovat">
            <IconMic className="ic" />
            {lightOf(dict, 'recite').tab}
          </a>
        </nav>
      </div>
      <div className="fan">
        <figure className="fan-phone fan-l">
          <Device>
            <AppShot src="/img/app-ai-answer.webp" time={time} alt={lightOf(dict, 'ai').title} sizes={SIZES.hero} />
          </Device>
        </figure>
        <figure className="fan-phone fan-r">
          <Device>
            <RecitationDemo read={11} dict={dict} time={time} />
          </Device>
        </figure>
        <figure className="fan-phone fan-c">
          <Device>
            <LockScreen lang={lang} wall="dawn" ayahKey="94:5" date={date} time={time} eager sizes={SIZES.hero} />
          </Device>
        </figure>
      </div>
    </section>
  )
}

/* ---------------- Manifest: the ayah, large, then what Noorain gives ---------------- */

/** Words of the statement turn from grey to ink as it scrolls through the screen. */
function Manifest({ dict, lang }: { dict: Dict; lang: Lang }) {
  const a = ayah(lang, '13:28')
  const text = useRef<HTMLParagraphElement | null>(null)
  useEffect(() => {
    const el = text.current
    if (!el) return
    const words = [...el.querySelectorAll<HTMLElement>('.w-say')]
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      words.forEach((w) => w.classList.add('lit'))
      return
    }
    let lit = -1
    let frame = 0
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const H = innerHeight
      // Lighting starts as the text enters the lower part of the screen and ends above the middle.
      const p = Math.min(1, Math.max(0, (H * 0.9 - r.top) / (r.height + H * 0.35)))
      const n = Math.round(p * words.length)
      if (n === lit) return
      lit = n
      words.forEach((w, i) => w.classList.toggle('lit', i < n))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [lang])
  return (
    <section className="manifest" aria-label={a.ref}>
      <figure className="ayah-moment">
        <p className="ayah-ar" lang="ar" dir="rtl">
          {a.ar}
        </p>
        <div className="ayah-rule" aria-hidden="true">
          <span />
          <Star />
          <span />
        </div>
        <figcaption>
          <p className="ayah-tr">{a.tr}</p>
          <p className="ayah-ref">{a.ref}</p>
        </figcaption>
      </figure>
      <p className="say" ref={text}>
        {dict.manifest.lines.map((line, li) => (
          <span key={li} className="say-line">
            {line.split(' ').map((w, wi) => (
              <span key={wi} className="w-say">
                {w}{' '}
              </span>
            ))}
          </span>
        ))}
      </p>
    </section>
  )
}

/* ---------------- Highlights: everything the app does, card by card ---------------- */

type Card = { key: string; title: string; line: string; tone: string; screen: ReactNode }

function Highlights({ dict, lang, time, date }: { dict: Dict; lang: Lang; time: string; date: string }) {
  const track = useRef<HTMLUListElement | null>(null)
  const [active, setActive] = useState(0)
  // Apple's highlights gallery: it turns over by itself while on screen, a pill of dots shows where it is
  // and how long until the next card, and a button pauses it. Any touch, drag or key hands it to the visitor.
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [box, seen] = useSeen<HTMLElement>(0.5)
  const m = dict.more.items
  // The three main features have their own sections; the cards hold everything else.
  const cards: Card[] = [
    { key: 'offline', title: m[0].title, line: m[0].body, tone: 'mist', screen: <AppShot src="/img/app-surahs.webp" time={time} alt="" sizes={SIZES.card} /> },
    { key: 'notes', title: m[1].title, line: m[1].body, tone: 'paper', screen: <AppShot src="/img/app-reader-note.webp" time={time} alt="" sizes={SIZES.card} /> },
    { key: 'days', title: m[4].title, line: m[4].body, tone: 'night', screen: <DaysScreen dict={dict} time={time} /> },
    { key: 'listen', title: m[2].title, line: m[2].body, tone: 'teal', screen: <AppShot src="/img/app-ayah-menu.webp" time={time} alt="" sizes={SIZES.card} /> },
    { key: 'reader', title: m[5].title, line: m[5].body, tone: 'paper', screen: <ReaderScreen lang={lang} time={time} /> },
    {
      key: 'remind',
      title: m[3].title,
      line: m[3].body,
      tone: 'night',
      screen: (
        // The app's real notification over its lock screen.
        <div className="notif-screen">
          <LockScreen lang={lang} wall="night" ayahKey="2:153" date={date} time={time} sizes={SIZES.card} />
          <img className="notif" src="/img/app-reminder.webp" alt="" loading="lazy" decoding="async" width={720} height={193} />
        </div>
      ),
    },
  ]

  const cardsOf = () => Array.from(track.current?.querySelectorAll<HTMLElement>('.hl-card') ?? [])
  const onScroll = () => {
    const el = track.current
    if (!el) return
    const all = cardsOf()
    const start = all[0]?.offsetLeft ?? 0
    // The last cards can never reach the start edge: at the end of the track the last card is the one shown.
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 8
    let i = 0
    all.forEach((c, n) => {
      if (c.offsetLeft - start <= el.scrollLeft + 24) i = n
    })
    setActive(atEnd ? all.length - 1 : i)
  }
  const go = (i: number) => {
    const el = track.current
    const c = cardsOf()[i]
    if (!el || !c) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: c.offsetLeft - (cardsOf()[0]?.offsetLeft ?? 0), behavior: reduce ? 'auto' : 'smooth' })
  }
  // biome-ignore lint/correctness/useExhaustiveDependencies: go only reads refs; the timer restarts on each card.
  useEffect(() => {
    if (!playing || !seen) return
    const t = window.setTimeout(() => go((active + 1) % cards.length), 5000)
    return () => clearTimeout(t)
  }, [playing, seen, active, cards.length])
  const stop = () => setPlaying(false)

  return (
    <section id="imkoniyatlar" className="hl" aria-labelledby="hl-h" ref={box}>
      <h2 id="hl-h" className="section-title">
        {dict.highlights.title}
      </h2>
      {/* Focusable so keyboard users can scroll it with the arrow keys (it has no other focusable content). */}
      <ul className="hl-track" ref={track} onScroll={onScroll} onPointerDown={stop} onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && stop()} onKeyDown={stop} tabIndex={0} aria-labelledby="hl-h">
        {cards.map((c) => (
          <li key={c.key} className={`hl-card hl-${c.tone}`}>
            <div className="hl-text">
              <h3>{c.title}</h3>
              <p>{c.line}</p>
            </div>
            <div className="hl-media" aria-hidden="true">
              <Device>{c.screen}</Device>
            </div>
          </li>
        ))}
      </ul>
      <div className="hl-nav">
        <div className="hl-dots">
          {cards.map((c, i) => (
            <button
              key={c.key}
              type="button"
              aria-label={`${dict.highlights.go} ${i + 1} / ${cards.length}: ${c.title}`}
              aria-current={i === active ? 'true' : undefined}
              className={i === active ? (playing && seen ? 'on run' : 'on') : undefined}
              onClick={() => {
                stop()
                go(i)
              }}
            >
              <i />
            </button>
          ))}
        </div>
        <button type="button" className="round hl-play" aria-label={playing ? dict.highlights.pause : dict.highlights.play} onClick={() => setPlaying(!playing)}>
          {playing ? (
            <svg viewBox="0 0 24 24" className="ic" aria-hidden="true">
              <path d="M8 5v14M16 5v14" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="ic ic-fill" aria-hidden="true">
              <path d="M8 5.5v13l10.5-6.5z" />
            </svg>
          )}
        </button>
      </div>
    </section>
  )
}

/* ---------------- The three main features, each something to try ---------------- */

function Points({ items }: { items: string[] }) {
  return (
    <ul className="points">
      {items.map((p) => (
        <li key={p}>
          <Star className="pt-star" />
          {p}
        </li>
      ))}
    </ul>
  )
}

/**
 * The day on one lock screen, Apple's pinned scene: the phone stays on screen while the page scrolls past it,
 * and the clock walks from dawn to night, the wallpaper and the ayah turning over with each step.
 * Native scrolling drives it (no scroll capture); each step is plain text in the page as well.
 */
const DAY_WALLS: Wall[] = ['dawn', 'morning', 'morning', 'night']
function DayScene({ dict, lang, date }: { dict: Dict; lang: Lang; date: string }) {
  const box = useRef<HTMLElement | null>(null)
  const [step, setStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const steps = dict.day.steps
  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const el = box.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const run = r.height - innerHeight
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0
      setProgress(p)
      setStep(Math.min(steps.length - 1, Math.floor(p * steps.length)))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [steps.length])
  const s = steps[step]
  return (
    <section className="day" ref={box} aria-labelledby="day-h" style={{ '--steps': steps.length } as CSSProperties}>
      <div className="day-sticky">
        <div className="day-copy">
          <p className="eyebrow">{dict.day.eyebrow}</p>
          <h2 id="day-h">{dict.day.title}</h2>
          <ol className="day-steps">
            {steps.map((x, i) => (
              <li key={x.time} className={i === step ? 'on' : i < step ? 'past' : undefined} aria-current={i === step ? 'step' : undefined}>
                <span className="day-time">{x.time}</span>
                <span className="day-text">
                  <strong>{x.name}</strong>
                  <span>{x.line}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="day-bar" aria-hidden="true">
            <i style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
        <div className="day-phone">
          <Device>
            <LockScreen lang={lang} wall={DAY_WALLS[step]} ayahKey={LOCK_AYAHS[step]} date={date} time={s.time} sizes={SIZES.tile} />
          </Device>
        </div>
      </div>
    </section>
  )
}

/** Three plain facts in large type, as Apple sets its numbers; every one is true of the app today. */
function Facts({ dict }: { dict: Dict }) {
  return (
    <section className="facts" aria-label={dict.hero.lightsLabel}>
      <ul>
        {dict.facts.map((f) => (
          <li key={f.n}>
            <strong>{f.n}</strong>
            <span>{f.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** An Apple-style section head: a small eyebrow naming the feature over the large title. */
function DeepHead({ id, title, lede, eyebrow }: { id: string; title: string; lede: string; eyebrow: string }) {
  return (
    <div className="deep-head">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      <p className="lede">{lede}</p>
    </div>
  )
}

function AiTile({ dict, time, chat, ask }: { dict: Dict; time: string; chat: ReturnType<typeof useAsk>['state']; ask: (q: string) => void }) {
  return (
    <section id="yordamchi" className="deep" aria-labelledby="yordamchi-h">
      <DeepHead id="yordamchi-h" eyebrow={lightOf(dict, 'ai').tab} title={dict.ai.title} lede={dict.ai.lede} />
      <div className="tile tile-split">
        <div className="tile-text">
          <Points items={dict.ai.points} />
          <p className="honest">{dict.ai.note}</p>
          <div className="try">
            <h3>{dict.ai.tryTitle}</h3>
            <AskBox dict={dict} state={chat} ask={ask} />
          </div>
        </div>
        <figure className="tile-media">
          <Device>{chat.status === 'idle' ? <AppShot src="/img/app-ai-sources.webp" time={time} alt={dict.ai.title} /> : <LiveChat dict={dict} state={chat} time={time} />}</Device>
          <figcaption aria-live="polite">{chat.status === 'idle' ? dict.ai.captions[0] : dict.ask.liveCaption}</figcaption>
        </figure>
      </div>
    </section>
  )
}

function LockTile({ dict, lang, time, date }: { dict: Dict; lang: Lang; time: string; date: string }) {
  const [wall, setWall] = useState<Wall>('dawn')
  const [platform, setPlatform] = useState<Platform>('android')
  const [k, setK] = useState(2)
  // While the tile is on screen the ayah turns over by itself, as it does every hour on the phone;
  // the first touch hands it to the visitor.
  const [auto, setAuto] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [ref, seen] = useSeen<HTMLDivElement>(0.45)
  useEffect(() => {
    if (!auto || !seen) return
    const t = window.setTimeout(() => setK((v) => (v + 1) % LOCK_AYAHS.length), 6000)
    return () => clearTimeout(t)
  }, [auto, seen, k])
  return (
    <section id="oyat" className="deep" aria-labelledby="oyat-h">
      <DeepHead id="oyat-h" eyebrow={dict.lock.eyebrow} title={dict.lock.title} lede={dict.lock.lede} />
      <div className="tile tile-dark" ref={ref}>
        <figure className="tile-media">
          <div className="lock-stage">
            <Device>
              <LockScreen lang={lang} wall={wall} ayahKey={LOCK_AYAHS[k]} date={date} time={time} platform={platform} />
            </Device>
            {/* The iPhone widget is small on the phone, as it is on a real lock screen: it is shown again,
                large and whole, as Apple shows a detail. The phone keeps the true size. */}
            {platform === 'iphone' && <WidgetZoom lang={lang} ayahKey={LOCK_AYAHS[k]} />}
          </div>
          <div className="seg" role="radiogroup" aria-label={dict.lock.platformLabel}>
            {(['android', 'iphone'] as const).map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={p === platform}
                onClick={() => {
                  setAuto(false)
                  setPlatform(p)
                }}
              >
                {p === 'android' ? 'Android' : 'iPhone'}
              </button>
            ))}
          </div>
          <div className="lock-tools">
            {/* On iPhone the widget sits on the visitor's own wallpaper: there is nothing to choose. */}
            {platform === 'android' && (
              <div className="walls" role="radiogroup" aria-label={dict.lock.wallLabel}>
                {WALLS.map((w, i) => (
                  <button
                    key={w}
                    type="button"
                    role="radio"
                    aria-checked={w === wall}
                    aria-label={dict.lock.walls[i]}
                    title={dict.lock.walls[i]}
                    className={`wall wall-${w}`}
                    onClick={() => {
                      setAuto(false)
                      setWall(w)
                    }}
                  />
                ))}
              </div>
            )}
            <button
              type="button"
              className="pill-glass"
              onClick={() => {
                setAuto(false)
                setK((k + 1) % LOCK_AYAHS.length)
              }}
            >
              <IconRefresh className="ic" />
              {dict.lock.another}
            </button>
          </div>
          <figcaption>{platform === 'iphone' ? dict.lock.iphoneCaption : dict.lock.captions[0]}</figcaption>
        </figure>
        <ul className="lock-points">
          {dict.lock.points.map((p) => (
            <li key={p}>
              <Star className="pt-star" />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** The Android widgets on a home screen; they pop in one by one when the tile is in view. */
function WidgetTile({ dict, lang, time }: { dict: Dict; lang: Lang; time: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.35)
  return (
    <section id="vidjetlar" className="deep" aria-labelledby="vidjetlar-h">
      <DeepHead id="vidjetlar-h" eyebrow={dict.widgets.tab} title={dict.widgets.title} lede={dict.widgets.lede} />
      <div className="tile tile-split tile-widgets">
        <div className="tile-text">
          <Points items={dict.widgets.points} />
          <p className="honest">{dict.widgets.iphone}</p>
        </div>
        <div className="tile-media" ref={ref}>
          <figure className={seen ? 'hs-in' : undefined}>
            <Device>
              <HomeScreen lang={lang} dict={dict} time={time} />
            </Device>
            <figcaption>{dict.widgets.captions[0]}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}

function ReciteTile({ dict, time }: { dict: Dict; time: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.4)
  const read = useReading(seen)
  return (
    <section id="tilovat" className="deep" aria-labelledby="tilovat-h">
      <DeepHead id="tilovat-h" eyebrow={lightOf(dict, 'recite').tab} title={dict.recite.title} lede={dict.recite.lede} />
      <div className="tile tile-split tile-recite">
        <div className="tile-text">
          <Points items={dict.recite.points} />
          <p className="honest">{dict.recite.note}</p>
        </div>
        <div className="tile-media pair" ref={ref}>
          <figure>
            <Device>
              <RecitationDemo read={read} dict={dict} time={time} />
            </Device>
            <figcaption>{lightOf(dict, 'recite').caption}</figcaption>
          </figure>
          <figure>
            <Device>
              <AppShot src="/img/app-recite-history.webp" time={time} alt={dict.recite.captions[1]} sizes={SIZES.pair} />
            </Device>
            <figcaption>{dict.recite.captions[1]}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}

function Trust({ dict }: { dict: Dict }) {
  return (
    <section className="trust" aria-labelledby="trust-h">
      <h2 id="trust-h" className="section-title">
        {dict.trust.title}
      </h2>
      <ul className="trust-list">
        {dict.trust.items.map((t) => (
          <li key={t.title}>
            <h3>{t.title}</h3>
            <p>{t.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------------- Footer ---------------- */

function Footer({ dict, lang }: { dict: Dict; lang: Lang }) {
  return (
    <footer className="foot">
      <div className="foot-inner">
        <div className="foot-brand">
          <Brand href={pathFor(lang, 'home')} light />
          <p>{dict.footer.tagline}</p>
        </div>
        <nav className="foot-links" aria-label="Noorain">
          <a href={pathFor(lang, 'privacy')}>{dict.footer.privacy}</a>
          <a href={pathFor(lang, 'terms')}>{dict.footer.terms}</a>
          <a href={pathFor(lang, 'delete-account')}>{dict.footer.del}</a>
          <a href={TELEGRAM_URL} target="_blank" rel="noopener">
            Telegram · @noorain_uz
          </a>
        </nav>
        <p className="foot-copy">© 2026 Noorain</p>
      </div>
    </footer>
  )
}

/* ---------------- Legal pages ---------------- */

/** The Telegram handle and {email} become links; the address itself lives in contact.ts. */
function linkify(text: string) {
  return text.split(/(@noorain_uz|\{email\})/).map((p, i) =>
    p === '@noorain_uz' ? (
      <a key={i} href={TELEGRAM_URL} target="_blank" rel="noopener">
        @noorain_uz
      </a>
    ) : p === '{email}' ? (
      <a key={i} href={`mailto:${CONTACT_EMAIL}`}>
        {CONTACT_EMAIL}
      </a>
    ) : (
      p
    ),
  )
}

function LegalPage({ id, lang, setLang, dict }: { id: LegalId; lang: Lang; setLang: (l: Lang) => void; dict: Dict }) {
  const doc = LEGAL[lang][id]
  return (
    <div className="legal-page">
      <Header lang={lang} setLang={setLang} dict={dict} page={id} />
      <main id="main" className="legal-main">
        <div className="legal-band">
          <div className="legal-band-inner">
            <a className="back" href={pathFor(lang, 'home')}>
              <ArrowLeft className="ic" />
              {dict.backHome}
            </a>
            <h1>{doc.title}</h1>
            <p className="updated">{doc.updated}</p>
          </div>
        </div>
        <div className="legal">
          <nav className="legal-tabs" aria-label={dict.footer.legal}>
            {LEGAL_IDS.map((l) => (
              <a key={l} href={pathFor(lang, l)} aria-current={l === id ? 'page' : undefined}>
                {LEGAL[lang][l].title}
              </a>
            ))}
          </nav>
          <p className="legal-intro">{doc.intro}</p>
          {doc.sections.map((s, i) => (
            <section key={i}>
              <h2>{s.h}</h2>
              {s.list &&
                (s.ordered ? (
                  <ol>
                    {s.list.map((li, j) => (
                      <li key={j}>{linkify(li)}</li>
                    ))}
                  </ol>
                ) : (
                  <ul>
                    {s.list.map((li, j) => (
                      <li key={j}>{linkify(li)}</li>
                    ))}
                  </ul>
                ))}
              {s.p?.map((p, j) => <p key={j}>{linkify(p)}</p>)}
            </section>
          ))}
        </div>
      </main>
      <Footer dict={dict} lang={lang} />
    </div>
  )
}

/* ---------------- Not found ---------------- */

/** Unknown addresses: says so plainly and is kept out of search results (noindex). */
function NotFound({ lang, setLang, dict }: { lang: Lang; setLang: (l: Lang) => void; dict: Dict }) {
  return (
    <div className="legal-page">
      <Header lang={lang} setLang={setLang} dict={dict} page="not-found" />
      <main id="main" className="legal-main">
        <div className="legal-band">
          <div className="legal-band-inner">
            <p className="updated">404</p>
            <h1>{dict.notFound.title}</h1>
          </div>
        </div>
        <div className="legal">
          <p className="legal-intro">{dict.notFound.body}</p>
          <p className="notfound-home">
            <a className="btn" href={pathFor(lang, 'home')}>
              <ArrowLeft className="ic" />
              <span>{dict.backHome}</span>
            </a>
          </p>
          <nav className="legal-tabs notfound-links" aria-label={dict.footer.legal}>
            {LEGAL_IDS.map((l) => (
              <a key={l} href={pathFor(lang, l)}>
                {LEGAL[lang][l].title}
              </a>
            ))}
          </nav>
        </div>
      </main>
      <Footer dict={dict} lang={lang} />
    </div>
  )
}

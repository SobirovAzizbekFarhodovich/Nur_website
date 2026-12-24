import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { type Dict, type Lang, TELEGRAM_URL } from './i18n'
import { pathFor } from './routes'
import { Star, TelegramIcon } from './icons'
import { StatusBar } from './Phone'

/* ---------- The site's live AI: one question, a grounded answer, shown on the phone ---------- */

export type AskError = 'daily_limit' | 'too_fast' | 'unavailable' | 'question_length'
export type AskState =
  | { status: 'idle' }
  | { status: 'loading'; question: string }
  | { status: 'done'; question: string; answer: string; sources: string[]; remaining: number | null }
  | { status: 'error'; question: string; error: AskError; retry?: number }

const MAX_CHARS = 300

const CITE = /^[—–]\s*/

/** The sources the answer itself cites ("— Kahf surasi, 67-71-oyatlar" lines). The API's
    `sources` list is every passage retrieved, including ones the answer did not use (a hadith
    about sea water under a question on patience), so listing it under the answer misled. */
function citedSources(answer: string): string[] {
  const cites = answer
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => CITE.test(l))
    .map((l) => l.replace(CITE, '').trim())
    .filter(Boolean)
  return [...new Set(cites)].slice(0, 3)
}

/** The visitor's permission to send questions to Google Gemini, as the apps ask for it.
    `waiting` is the question that made us ask: it is sent on "agree", and never otherwise. */
export type AskConsent = { granted: boolean; waiting: string | null; agree: () => void; decline: () => void; revoke: () => void }

export function useAsk(lang: Lang) {
  const [state, setState] = useState<AskState>({ status: 'idle' })
  // Kept in memory only: a new visit asks again, and nothing more is stored in the browser than
  // the privacy policy says (the chosen language).
  const [granted, setGranted] = useState(false)
  const [waiting, setWaiting] = useState<string | null>(null)
  /** Sends a question. Only reached with permission: from ask() and agree() below. */
  const send = async (raw: string) => {
    const question = raw.replace(/\s+/g, ' ').trim()
    if (!question || state.status === 'loading') return
    if (question.length > MAX_CHARS) {
      setState({ status: 'error', question, error: 'question_length' })
      return
    }
    setState({ status: 'loading', question })
    try {
      const res = await fetch('/api/v1/public/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, language: lang }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && typeof data.answer === 'string' && data.answer.trim()) {
        setState({
          status: 'done',
          question,
          answer: data.answer,
          sources: citedSources(data.answer),
          remaining: typeof data.remaining === 'number' ? data.remaining : null,
        })
      } else if (res.status === 429) {
        setState({ status: 'error', question, error: data.error === 'daily_limit' ? 'daily_limit' : 'too_fast', retry: data.retry_after })
      } else if (data.error === 'question_length') {
        setState({ status: 'error', question, error: 'question_length' })
      } else {
        setState({ status: 'error', question, error: 'unavailable' })
      }
    } catch {
      setState({ status: 'error', question, error: 'unavailable' })
    }
  }
  /** The one way in for a question, typed or suggested: without permission it waits for it. */
  const ask = (raw: string) => {
    if (!raw.trim() || state.status === 'loading') return
    if (granted) void send(raw)
    else setWaiting(raw)
  }
  const consent: AskConsent = {
    granted,
    waiting,
    agree: () => {
      setGranted(true)
      setWaiting(null)
      if (waiting) void send(waiting)
    },
    decline: () => setWaiting(null),
    revoke: () => setGranted(false),
  }
  return { state, ask, consent }
}

/** The question box in the 13:00 scene: suggested questions and a one-line field. */
export function AskBox({ dict, lang, state, ask, consent }: { dict: Dict; lang: Lang; state: AskState; ask: (q: string) => void; consent: AskConsent }) {
  const [text, setText] = useState('')
  const [declined, setDeclined] = useState(false)
  const field = useRef<HTMLInputElement | null>(null)
  const busy = state.status === 'loading'
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (text.trim()) ask(text)
  }
  return (
    <div className="ask">
      <div className="ask-chips">
        {dict.ask.chips.map((c) => (
          <button key={c} type="button" className="chip" disabled={busy} onClick={() => ask(c)}>
            {c}
          </button>
        ))}
      </div>
      <form className="ask-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="ask-q">
          {dict.ask.placeholder}
        </label>
        <input
          ref={field}
          id="ask-q"
          type="text"
          value={text}
          maxLength={MAX_CHARS}
          placeholder={dict.ask.placeholder}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
          enterKeyHint="send"
        />
        <button type="submit" className="ask-send" disabled={busy || !text.trim()} aria-label={dict.ask.send}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" fill="currentColor" />
          </svg>
        </button>
      </form>
      {consent.waiting !== null ? (
        <ConsentCard
          dict={dict}
          lang={lang}
          onAgree={() => {
            setDeclined(false)
            consent.agree()
            field.current?.focus({ preventScroll: true })
          }}
          onDecline={() => {
            setDeclined(true)
            consent.decline()
            field.current?.focus({ preventScroll: true })
          }}
        />
      ) : (
        <p className="ask-note" role="status">
          {consent.granted ? (
            <>
              {dict.ask.consent.granted}{' '}
              <button type="button" className="ask-revoke" onClick={consent.revoke}>
                {dict.ask.consent.revoke}
              </button>
            </>
          ) : declined ? (
            dict.ask.consent.required
          ) : null}
        </p>
      )}
      <p className="ask-note">{dict.ask.note}</p>
    </div>
  )
}

/** What the apps' consent sheet says, in place under the question box. */
function ConsentCard({ dict, lang, onAgree, onDecline }: { dict: Dict; lang: Lang; onAgree: () => void; onDecline: () => void }) {
  const c = dict.ask.consent
  const card = useRef<HTMLElement | null>(null)
  // The button that opened it is above the card: take the reader to the question being asked.
  useEffect(() => card.current?.focus(), [])
  return (
    <section className="consent" ref={card} tabIndex={-1} aria-labelledby="consent-h">
      <h4 id="consent-h">{c.title}</h4>
      <ul>
        {[c.sent, c.processor, c.noAds, c.withdraw].map((line) => (
          <li key={line}>
            <Star className="pt-star" />
            {line}
          </li>
        ))}
      </ul>
      <p>
        <a href={pathFor(lang, 'privacy')} target="_blank" rel="noopener">
          {dict.footer.privacy}
        </a>
      </p>
      <div className="consent-actions">
        <button type="button" className="btn" onClick={onAgree}>
          <span>{c.agree}</span>
        </button>
        <button type="button" className="chip" onClick={onDecline}>
          {c.notNow}
        </button>
      </div>
    </section>
  )
}

/* A small, safe renderer for the answer's light Markdown: paragraphs, bullets, "> " quotes,
   *italic*, **bold**, and "— source" lines. No HTML from the server is ever injected. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|_([^_]+)_/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1]) out.push(<strong key={k++}>{m[1]}</strong>)
    else out.push(<em key={k++}>{m[2] ?? m[3]}</em>)
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

type Run = { kind: 'p' | 'quote' | 'list' | 'cite'; lines: string[] }

/** Splits a paragraph block into runs of one kind. The model mixes them inside one block:
    "…shunday deyilgan:" then "> [18:67] …" lines then "— Kahf surasi, 67-71-oyatlar". */
function runs(block: string): Run[] {
  const out: Run[] = []
  for (const raw of block.split('\n')) {
    const l = raw.trim()
    if (!l) continue
    const kind: Run['kind'] = l.startsWith('>') ? 'quote' : /^[-•*]\s+/.test(l) ? 'list' : CITE.test(l) ? 'cite' : 'p'
    const text = kind === 'quote' ? l.replace(/^>\s?/, '') : kind === 'list' ? l.replace(/^[-•*]\s+/, '') : l
    if (!text.trim()) continue
    const last = out[out.length - 1]
    if (last && last.kind === kind && kind !== 'cite') last.lines.push(text)
    else out.push({ kind, lines: [text] })
  }
  return out
}

/** A quoted ayah line: "[18:67] text" shows its reference as a small label. */
function QuoteLine({ text }: { text: string }) {
  const m = text.match(/^\[(\d{1,3}:\d{1,3})\]\s*(.*)$/)
  return m ? (
    <p>
      <span className="vref">{m[1]}</span> {inline(m[2])}
    </p>
  ) : (
    <p className="q-head">{inline(text)}</p>
  )
}

function Answer({ text }: { text: string }) {
  const parts = text
    .replace(/\r/g, '')
    .split(/\n{2,}/)
    .flatMap(runs)
  return (
    <>
      {parts.map((r, i) =>
        r.kind === 'list' ? (
          <ul key={i}>
            {r.lines.map((l, j) => (
              <li key={j}>{inline(l)}</li>
            ))}
          </ul>
        ) : r.kind === 'quote' ? (
          <blockquote key={i}>
            {r.lines.map((l, j) => (
              <QuoteLine key={j} text={l} />
            ))}
          </blockquote>
        ) : r.kind === 'cite' ? (
          <p key={i} className="cite">
            {inline(r.lines[0])}
          </p>
        ) : (
          <p key={i}>
            {r.lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </span>
            ))}
          </p>
        ),
      )}
    </>
  )
}

/** The phone's AI screen while a visitor is asking: drawn in the app's own components. */
export function LiveChat({ dict, state, time }: { dict: Dict; state: Exclude<AskState, { status: 'idle' }>; time: string }) {
  const body = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    body.current?.scrollTo({ top: 0 })
  }, [state.status])
  const error = state.status === 'error' ? state.error : null
  return (
    <div className="livechat">
      <StatusBar time={time} />
      <div className="lc-band">
        <p className="lc-title">{dict.ask.screenTitle}</p>
        <p className="lc-sub">{dict.ask.screenSub}</p>
      </div>
      <div className="lc-body" ref={body} aria-live="polite">
        <p className="lc-q">{state.question}</p>
        {state.status === 'loading' && (
          <div className="lc-card lc-wait">
            <p className="lc-name">
              <Star className="lc-star" />
              Noorain
            </p>
            <p className="lc-typing">
              {dict.ask.thinking}
              <span className="dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </p>
          </div>
        )}
        {state.status === 'done' && (
          <div className="lc-card">
            <p className="lc-name">
              <Star className="lc-star" />
              Noorain
            </p>
            <div className="lc-answer">
              <Answer text={state.answer} />
            </div>
            {state.sources.length > 0 && (
              <div className="lc-sources">
                <p className="lc-sources-h">{dict.ask.sources}</p>
                <ul>
                  {state.sources.map((s) => (
                    <li key={s}>
                      <Star className="lc-bullet" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="lc-foot">
              {dict.ask.notFatwa}
              {state.remaining !== null && ` · ${dict.ask.remaining.replace('{n}', String(state.remaining))}`}
            </p>
          </div>
        )}
        {error && (
          <div className="lc-card lc-error">
            <p>
              {error === 'too_fast'
                ? dict.ask.errors.too_fast.replace('{n}', String(state.status === 'error' && state.retry ? state.retry : 15))
                : dict.ask.errors[error]}
            </p>
            {error === 'daily_limit' && (
              <a className="lc-tg" href={TELEGRAM_URL} target="_blank" rel="noopener">
                <TelegramIcon className="ic" />
                @noorain_uz
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

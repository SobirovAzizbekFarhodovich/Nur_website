import { DICTS, LANGS, type Lang } from './i18n'
import { LEGAL } from './legal'
import { ALL_LANGS, HREFLANG, OG_LOCALE, type Page, urlFor } from './routes'

/* The page's <head>: one description used both by the build (static HTML) and in the
   browser (when the language changes without a reload). */

export type Head = {
  htmlLang: string
  title: string
  description: string
  canonical: string | null
  alternates: { hreflang: string; href: string }[]
  ogLocale: string
  noindex: boolean
  /** The hero's first image, worth preloading on the landing page only. */
  preloadHero: boolean
}

/** The first sentence, so the description stays a sentence and near search-snippet length. */
function firstSentence(text: string) {
  const m = text.match(/^.+?[.!?](?=\s|$)/)
  return m ? m[0] : text
}

export function headFor(lang: Lang, page: Page): Head {
  const dict = DICTS[lang]
  const htmlLang = LANGS.find((l) => l.id === lang)!.html
  const base = { htmlLang, ogLocale: OG_LOCALE[lang] }
  if (page === 'not-found') {
    return { ...base, title: `${dict.notFound.title} — Noorain`, description: dict.notFound.body, canonical: null, alternates: [], noindex: true, preloadHero: false }
  }
  const alternates = [
    ...ALL_LANGS.map((l) => ({ hreflang: HREFLANG[l], href: urlFor(l, page) })),
    { hreflang: 'x-default', href: urlFor('uz', page) },
  ]
  if (page === 'home') {
    return { ...base, title: dict.meta.title, description: dict.meta.description, canonical: urlFor(lang, page), alternates, noindex: false, preloadHero: true }
  }
  const doc = LEGAL[lang][page]
  return {
    ...base,
    title: `${doc.title} — Noorain`,
    description: firstSentence(doc.intro),
    canonical: urlFor(lang, page),
    alternates,
    noindex: false,
    preloadHero: false,
  }
}

/* ---------- In the browser ---------- */

function meta(attr: 'name' | 'property', key: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (content === null) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

export function applyHead(h: Head) {
  document.documentElement.lang = h.htmlLang
  document.title = h.title
  meta('name', 'description', h.description)
  meta('name', 'robots', h.noindex ? 'noindex' : null)
  meta('property', 'og:title', h.title)
  meta('property', 'og:description', h.description)
  meta('property', 'og:url', h.canonical)
  meta('property', 'og:locale', h.ogLocale)

  document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((el) => el.remove())
  const link = (attrs: Record<string, string>) => {
    const el = document.createElement('link')
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
    document.head.appendChild(el)
  }
  if (h.canonical) link({ rel: 'canonical', href: h.canonical })
  for (const a of h.alternates) link({ rel: 'alternate', hreflang: a.hreflang, href: a.href })
}

/* ---------- At build time ---------- */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The landing page's first paint is the hero lock screen's wallpaper; same srcset and sizes
    as its <img> (Phone.tsx srcSet, SIZES.hero), or the browser fetches it twice. */
const HERO_PRELOAD =
  '<link rel="preload" as="image" href="/img/wall-dawn.webp" imagesrcset="/img/wall-dawn-320.webp 320w, /img/wall-dawn-480.webp 480w, /img/wall-dawn.webp 600w" imagesizes="(min-width: 720px) 312px, 240px" type="image/webp" fetchpriority="high" />'

/** The page-specific <head> tags as HTML, for the pre-rendered files. */
export function headTags(h: Head): string {
  const lines = [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    h.noindex ? `<meta name="robots" content="noindex" />` : '',
    h.canonical ? `<link rel="canonical" href="${esc(h.canonical)}" />` : '',
    ...h.alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.href)}" />`),
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    h.canonical ? `<meta property="og:url" content="${esc(h.canonical)}" />` : '',
    `<meta property="og:locale" content="${h.ogLocale}" />`,
    h.preloadHero ? HERO_PRELOAD : '',
  ]
  return lines.filter(Boolean).join('\n    ')
}

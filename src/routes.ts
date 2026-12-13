import type { Lang } from './i18n'
import { LEGAL_IDS, type LegalId } from './legal'

/*
 * URLs. Uzbek Latin, the default, lives at the root; the other languages have a prefix, so
 * every language version of every page has its own address that search engines can index
 * and Play reviewers can open without JavaScript (the build pre-renders each one):
 *
 *   /            /uz-cyrl/            /ru/            /en/
 *   /privacy/    /uz-cyrl/privacy/    /ru/privacy/    /en/privacy/    (terms, delete-account alike)
 *
 * Every page is a directory with an index.html, and its canonical URL ends in "/": that is
 * what nginx serves directly (try_files $uri $uri/). A link without the slash (/privacy, as
 * given to Google Play) gets nginx's 301 to /privacy/. Old ?lang=ru links still work: the app
 * reads the parameter and moves to /ru/.
 */

export const SITE_URL = 'https://noorain.uz'

export type Page = 'home' | LegalId | 'not-found'
export type IndexedPage = Exclude<Page, 'not-found'>
export const INDEXED_PAGES: IndexedPage[] = ['home', ...LEGAL_IDS]

export const LANG_PREFIX: Record<Lang, string> = { uz: '', uzc: '/uz-cyrl', ru: '/ru', en: '/en' }
/** hreflang values (BCP 47). */
export const HREFLANG: Record<Lang, string> = { uz: 'uz', uzc: 'uz-Cyrl', ru: 'ru', en: 'en' }
export const OG_LOCALE: Record<Lang, string> = { uz: 'uz_UZ', uzc: 'uz_UZ', ru: 'ru_RU', en: 'en_US' }
export const ALL_LANGS: Lang[] = ['uz', 'uzc', 'ru', 'en']

export function pathFor(lang: Lang, page: IndexedPage): string {
  const prefix = LANG_PREFIX[lang]
  return page === 'home' ? `${prefix}/` : `${prefix}/${page}/`
}

export const urlFor = (lang: Lang, page: IndexedPage) => SITE_URL + pathFor(lang, page)

/** The language named by the path's prefix (null for the unprefixed Uzbek Latin pages) and the page. */
export function parsePath(pathname: string): { lang: Lang | null; page: Page } {
  let p = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '')
  let lang: Lang | null = null
  for (const l of ALL_LANGS) {
    const prefix = LANG_PREFIX[l]
    if (prefix && (p === prefix || p.startsWith(prefix + '/'))) {
      lang = l
      p = p.slice(prefix.length)
      break
    }
  }
  if (p === '') return { lang, page: 'home' }
  const id = p.slice(1)
  return { lang, page: (LEGAL_IDS as string[]).includes(id) ? (id as LegalId) : 'not-found' }
}

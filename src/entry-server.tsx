/* Build-time entry (vite build --ssr): scripts/prerender.mjs imports this to write static
   HTML for every language version of the legal pages, the 404 page and the landing <head>. */
import { renderToString } from 'react-dom/server'
import { Site } from './App'
import type { Lang } from './i18n'
import type { Page } from './routes'

export { headFor, headTags } from './seo'
export { ALL_LANGS, HREFLANG, INDEXED_PAGES, SITE_URL, pathFor, urlFor } from './routes'
export { LEGAL_UPDATED } from './legal'
export { CONTACT_EMAIL, CONTACT_EMAIL_CONFIRMED } from './contact'

export function renderBody(lang: Lang, page: Page): string {
  return renderToString(<Site lang={lang} setLang={() => {}} page={page} />)
}

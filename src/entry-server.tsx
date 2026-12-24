/* Build-time entry (vite build --ssr): scripts/prerender.mjs imports this to write static
   HTML for every language version of every page. */
import { renderToString } from 'react-dom/server'
import { Site } from './App'
import type { Lang } from './i18n'
import type { Page } from './routes'

export { headFor, headTags } from './seo'
export { ALL_LANGS, HREFLANG, INDEXED_PAGES, SITE_URL, pathFor, urlFor } from './routes'
export { LEGAL_UPDATED } from './legal'
export { CONTACT_EMAIL, CONTACT_EMAIL_CONFIRMED } from './contact'

/** The landing page's phones need a time; 13:00 on a fixed day, so two builds of the same
    source write the same files. */
const SAMPLE_TIME = new Date(2026, 9, 15, 13, 0)

export function renderBody(lang: Lang, page: Page): string {
  return renderToString(<Site lang={lang} setLang={() => {}} page={page} at={SAMPLE_TIME} />)
}

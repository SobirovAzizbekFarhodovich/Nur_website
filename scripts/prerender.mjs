// Writes static HTML after `vite build` (see the "build" script in package.json).
//
// Every language version of every page gets its own file with its own <title>, description,
// canonical and hreflang links. The legal pages and the 404 page also get their full content,
// so they read correctly without JavaScript (Play reviewers, crawlers, link previews); the
// landing page keeps an empty root because its phones show the visitor's live clock.
//
//   dist/index.html             /       (uz Latin)    dist/privacy/index.html      /privacy/
//   dist/ru/index.html          /ru/                  dist/ru/privacy/index.html   /ru/privacy/
//   dist/404.html               unknown URLs (noindex), dist/sitemap.xml
//
// Inputs: dist/index.html (the client build) and .ssr/entry-server.js (vite build --ssr).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, '.ssr')

const ssr = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href)
const template = readFileSync(join(dist, 'index.html'), 'utf8')
for (const marker of ['<!--seo-->', '<!--/seo-->', '<div id="root"></div>', '<html lang="']) {
  if (!template.includes(marker)) throw new Error(`prerender: dist/index.html lost ${marker}; see index.html`)
}

function html(lang, page, body) {
  const head = ssr.headFor(lang, page)
  // Cloudflare's Email Address Obfuscation (on for noorain.uz) rewrote the contact address
  // in these static pages to "[email protected]" plus a decoder script, so a reader without
  // JavaScript (a Play reviewer, a crawler, a link preview) saw no address on /privacy or
  // /delete-account. Cloudflare leaves text between email_off comments alone.
  const content = body ? `<!--email_off-->${body}<!--/email_off-->` : ''
  return template
    .replace(/<html lang="[^"]*">/, `<html lang="${head.htmlLang}">`)
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, ssr.headTags(head))
    .replace('<div id="root"></div>', `<div id="root">${content}</div>`)
}

function write(file, text) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}

let count = 0
for (const lang of ssr.ALL_LANGS) {
  for (const page of ssr.INDEXED_PAGES) {
    const body = page === 'home' ? '' : ssr.renderBody(lang, page)
    // "/" -> dist/index.html, "/ru/" -> dist/ru/index.html, "/ru/privacy/" -> dist/ru/privacy/index.html
    write(join(dist, ssr.pathFor(lang, page), 'index.html'), html(lang, page, body))
    count++
  }
}
write(join(dist, '404.html'), html('uz', 'not-found', ssr.renderBody('uz', 'not-found')))
count++

// sitemap.xml: every indexed URL, each listing its language alternates.
const alt = (page) =>
  [...ssr.ALL_LANGS.map((l) => [ssr.HREFLANG[l], ssr.urlFor(l, page)]), ['x-default', ssr.urlFor('uz', page)]]
    .map(([hl, href]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${href}"/>`)
    .join('\n')
const urls = ssr.INDEXED_PAGES.flatMap((page) =>
  ssr.ALL_LANGS.map((lang) => {
    const lastmod = ssr.LEGAL_UPDATED[page] ? `\n    <lastmod>${ssr.LEGAL_UPDATED[page]}</lastmod>` : ''
    return `  <url>\n    <loc>${ssr.urlFor(lang, page)}</loc>${lastmod}\n${alt(page)}\n  </url>`
  }),
)
write(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
)

rmSync(ssrDir, { recursive: true, force: true })
console.log(`prerender: ${count} pages + sitemap.xml (${urls.length} URLs)`)

if (!ssr.CONTACT_EMAIL_CONFIRMED) {
  console.warn(
    `\n  WARNING: the legal pages show ${ssr.CONTACT_EMAIL}, which is still a PLACEHOLDER.\n` +
      '  Make sure that mailbox exists, then set CONTACT_EMAIL_CONFIRMED = true in src/contact.ts.\n',
  )
}

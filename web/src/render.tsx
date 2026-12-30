import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { licenses, filesBase } from './data'
import { documentName, languages, origin, pageInfo, tag } from './paths'
import { toHtml } from './Reader'

const shell = readFileSync('dist/index.html','utf8')
const esc = (s:string) => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const urls: string[] = []

function write(path: string, file: string, contentPath = path) {
  const { lang, item, title, description, view } = pageInfo(contentPath)
  const canonical = origin + path
  const alternates = languages.map(l =>
    '<link rel="alternate" hreflang="' + tag(l) + '" href="' + origin + '/' + l + contentPath.slice(lang.length+1) + '"/>')
  const meta = [
    '<title>' + esc(title) + '</title>',
    '<meta name="description" content="' + esc(description) + '"/>',
    '<meta property="og:title" content="' + esc(title) + '"/>',
    '<meta property="og:description" content="' + esc(description) + '"/>',
    '<meta property="og:url" content="' + canonical + '"/>',
    '<meta property="og:image" content="' + origin + '/icon.png"/>',
    '<link rel="canonical" href="' + canonical + '"/>',
    ...alternates,
  ]
  if (item) meta.push('<link rel="alternate" type="application/json" href="' + item.links.json + '"/>')
  let initial
  if (item && view !== 'json') {
    const name = documentName(item,lang,view === 'legalcode')
    const text = readFileSync('public' + filesBase(item) + name,'utf8')
    initial = {path:contentPath, html:toHtml(text,lang,item)}
  }
  const html = renderToString(<StaticRouter location={contentPath}><App initial={initial}/></StaticRouter>)
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file, shell.replace('lang="zh-Hans"', 'lang="' + tag(lang) + '"')
    .replace('<!--head-->', () => meta.join('\n')).replace('<!--app-->', () => html))
  urls.push(canonical)
}

for (const lang of languages) {
  const suffixes = ['', 'choose/', 'notice/', 'guide/', 'faq/']
  for (const item of licenses) {
    const base = filesBase(item).slice(1)
    suffixes.push(base, base + 'legalcode/', base + 'json/')
  }
  for (const suffix of suffixes) {
    const path = '/' + lang + '/' + suffix
    write(path,'dist' + path + 'index.html')
  }
}
write('/','dist/index.html','/zh/')
writeFileSync('dist/404.html', shell.replace('<!--head-->','<title>GMPL · 404</title><meta name="robots" content="noindex"/>')
  .replace('<!--app-->','<a href="/">GMPL · 404</a>'))
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(url => '<url><loc>' + url + '</loc></url>').join('\n') + '\n</urlset>\n')
console.log('GMPL: pre-rendered ' + urls.length + ' pages')

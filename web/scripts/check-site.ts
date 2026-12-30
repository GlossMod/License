// yarn tsx scripts/check-site.ts [https://license.glossmod.com/] [--quick]
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { marked } from 'marked'
import { filesBase, licenses, rights, type License } from '../src/data.ts'

const origin = 'https://license.glossmod.com'
const quick = process.argv.includes('--quick')
const site = new URL(process.argv.slice(2).find((arg) => !arg.startsWith('--')) ?? 'http://localhost:4173/')
if (!site.pathname.endsWith('/')) site.pathname += '/'
const url = (path: string) => new URL(path.slice(1), site)
const original = (path: string) => new URL('../..' + path, import.meta.url)
const generated = (path: string) => new URL('../public' + path, import.meta.url)
const checks: Array<{ path: string; run: (body: Buffer) => void; status: number }> = []

function check(path: string, run: (body: Buffer) => void, status = 200) {
  checks.push({ path, run, status })
}

// Read only the known markup emitted by the static renderer, never client-side DOM.
function attr(tag: string, name: string) {
  return new RegExp('\\s' + name + '=["\']([^"\']*)["\']', 'i').exec(tag)?.[1]
}

function page(path: string, verify: (html: string) => void) {
  check(path, (body) => {
    const html = body.toString()
    const canonicals = (html.match(/<link\b[^>]*>/gi) ?? []).filter((tag) => attr(tag, 'rel') === 'canonical')
    assert.equal(canonicals.length, 1, 'expected one canonical link')
    assert.equal(attr(canonicals[0], 'href'), origin + path)
    verify(html)
  })
}

function compareTable(html: string) {
  const rows = [...html.matchAll(/<tr\b([^>]*\bdata-license=[^>]*)>([\s\S]*?)<\/tr>/gi)]
  const total = /class="matrix"[^>]*data-total="(\d+)"/.exec(html)?.[1]
  assert.equal(Number(total), licenses.length, 'incorrect comparison total')
  assert.equal(rows.length, Math.min(25, licenses.length), 'incomplete comparison page')
  for (const { slug, permissions } of licenses.slice(0, 25)) {
    const row = rows.find(([, tag]) => attr(tag, 'data-license') === slug)
    assert(row, 'missing row for ' + slug)
    assert(row[2].includes('/licenses/' + slug + '/1.0/badge.svg'), 'missing badge: ' + slug)
    const cells = row[2].match(/<td\b[^>]*\bdata-right=[^>]*>/gi) ?? []
    assert.equal(cells.length, rights.length, 'incomplete permissions for ' + slug)
    for (const key of rights) {
      const cell: string | undefined = cells.find((tag) => attr(tag, 'data-right') === key)
      const expected = permissions ? permissions[key] ? 'yes' : 'no' : 'custom'
      assert.equal(cell && attr(cell, 'data-state'), expected, slug + ': incorrect ' + key)
    }
  }
}

function text(html: string) {
  return html.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#(?:39|x27);|&apos;/gi, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
}

function documentBody(html: string, file: string) {
  const article = html.match(/<article\b[^>]*class="[^"]*\bdocument\b[^"]*"[^>]*>([\s\S]*?)<\/article>/i)
  assert(article, 'missing prerendered document')
  const source = readFileSync(original(file), 'utf8')
  // The reader replaces the original navigation. Compare every section of the actual text.
  const start = source.search(/^## /m)
  assert(start >= 0, 'missing source sections')
  const sections = source.slice(start).replace(/^\[.*\]\([^)]*\)(?: · \[.*\]\([^)]*\))+$/gm, '')
  const expected = text(marked.parse(sections, { async: false })).replace(/\s/g, '')
  assert(text(article[1]).replace(/\s/g, '').includes(expected), 'rendered text differs from ' + file)
}

function reader(license: License, lang: string, variant: string, file: string) {
  const path = '/' + lang + filesBase(license) + variant
  page(path, (html) => {
    const links = html.match(/<a\b[^>]*>/gi) ?? []
    assert(links.some((tag) => {
      const href = attr(tag, 'href')
      if (!href) return false
      const target = new URL(href, url(path))
      return target.href === url(file).href || target.href === origin + file
    }), 'missing original download link: ' + file)
    if (variant === 'json/') {
      const pre = html.match(/<pre\b[^>]*>([\s\S]*?)<\/pre>/i)
      assert(pre, 'missing prerendered JSON')
      assert(isDeepStrictEqual(JSON.parse(text(pre[1])), license), 'JSON preview differs from index')
    } else {
      documentBody(html, file)
      if (variant === 'legalcode/' && license.permissions) {
        const decisions = [...html.matchAll(/<td class="decision" data-state="(yes|no)"/g)]
        assert.deepEqual(decisions.map(m => m[1]), rights.map(r => license.permissions![r] ? 'yes' : 'no'))
      }
      if (!variant) assert(html.includes(filesBase(license) + 'badge.svg'), 'missing Deed badge')
    }
  })
}

assert.equal(licenses.length, 175, 'expected 174 fixed licenses and CUSTOM')
for (const lang of ['zh', 'en']) page('/' + lang + '/', compareTable)
check('/zh/licenses/no-such-license/1.0/', () => {}, 404)
const index = '/licenses/1.0/index.json'
check(index, (body) => assert(body.equals(readFileSync(generated(index))), 'catalog bytes differ'))
for (const license of licenses) {
  if (quick && !['by-nc', 'm000', 'custom'].includes(license.slug)) continue
  const base = filesBase(license)
  check(base + 'badge.svg', body => {
    assert(body.equals(readFileSync(generated(base + 'badge.svg'))), 'wrong badge')
    assert(body.toString().includes('href="' + license.links.zh.deed + '"'), 'wrong badge destination')
  })
  const json = base + 'license.json'
  check(json, (body) => {
    assert(body.equals(readFileSync(generated(json))), 'JSON bytes differ')
    assert(isDeepStrictEqual(JSON.parse(body.toString()), license), 'JSON differs from catalog')
  })
  const files = readdirSync(original(base)).filter((name) => /\.(md|txt)$/.test(name))
  for (const name of files) {
    if (quick && !/^(?:GMPL-NOTICE\.txt|(?:deed|legalcode)\.(?:zh-hans|en)\.md)$/.test(name)) continue
    const path = base + name
    check(path, (body) => {
      assert(body.equals(readFileSync(original(path))), 'download differs from repository')
      assert(body.equals(readFileSync(generated(path))), 'download differs from generated file')
    })
  }
  for (const [lang, suffix] of [['zh', 'zh-hans'], ['en', 'en']]) {
    reader(license, lang, '', base + 'deed.' + suffix + '.md')
    reader(license, lang, 'legalcode/', base + 'legalcode.' + suffix + '.md')
    reader(license, lang, 'json/', json)
  }
}

let next = 0
let failures = 0
async function worker() {
  while (next < checks.length) {
    const { path, status, run } = checks[next++]
    try {
      const response = await fetch(url(path), { signal: AbortSignal.timeout(20_000), redirect: 'manual' })
      const body = Buffer.from(await response.arrayBuffer())
      assert.equal(response.status, status, 'expected HTTP ' + status + ', got ' + response.status)
      run(body)
    } catch (error) {
      failures++
      console.error(path, error instanceof Error ? error.message : error)
    }
  }
}

await Promise.all(Array.from({ length: quick ? 3 : 6 }, worker))
console.log(site.href, checks.length - failures + '/' + checks.length, quick ? 'smoke checks passed' : 'checks passed')
if (failures) process.exitCode = 1

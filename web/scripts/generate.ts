import assert from 'node:assert/strict'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { License, Permissions, Right } from '../src/data'
import { writeBadges } from './badges'

const version = '1.0'
const origin = 'https://license.glossmod.com'
const output = 'public/licenses'
const requiredFiles = [
  'legalcode.zh-hans.md', 'legalcode.en.md', 'deed.zh-hans.md', 'deed.en.md', 'GMPL-NOTICE.txt',
]
const documentPattern = /^(?:(?:deed|legalcode)\.[a-z0-9-]+\.md|GMPL-NOTICE(?:\.[a-z0-9-]+)?\.txt)$/i

function documents(directory: string, pattern: RegExp) {
  return readdirSync(directory, { withFileTypes: true })
    .filter((f) => f.isFile() && pattern.test(f.name))
    .map((f) => f.name)
    .sort()
}

const names: Record<Right, string> = {
  R: 'Standalone redistribution',
  M: 'Modification',
  P: 'Modpack distribution',
  H: 'Rehosting',
  AI: 'AI use',
  AN: 'Use by Anthropic for its own purposes',
  C: 'Commercial use',
  F: 'Paid distribution',
}
const keys = Object.keys(names) as Right[]

// Friendly names are display aliases, not new legal editions or permissions.
// Keep the canonical GMPL code and ID beside every alias.
const displayNames: Record<string, { zh: string; en: string }> = {
  BY: { zh: 'GMPL-Open', en: 'GMPL-Open' },
  'BY-NC': { zh: 'GMPL-NonCommercial', en: 'GMPL-NonCommercial' },
  'BY-ND': { zh: 'GMPL-Original', en: 'GMPL-Original' },
  'BY-NC-ND': { zh: 'GMPL-NonCommercial-Original', en: 'GMPL-NonCommercial-Original' },
  'BY-NR': { zh: 'GMPL-Personal', en: 'GMPL-Personal' },
  'BY-NC-NP': { zh: 'GMPL-NonCommercial-Standalone', en: 'GMPL-NonCommercial-Standalone' },
  'BY-NC-NH': { zh: 'GMPL-NonCommercial-Direct', en: 'GMPL-NonCommercial-Direct' },
  'BY-NF': { zh: 'GMPL-FreeAccess', en: 'GMPL-FreeAccess' },
  'BY-NAI': { zh: 'GMPL-NoAI', en: 'GMPL-NoAI' },
  'BY-NAN': { zh: 'GMPL-NoAnthropic', en: 'GMPL-NoAnthropic' },
  'BY-NC-NAI-NAN': { zh: 'GMPL-NonCommercial-NoAI', en: 'GMPL-NonCommercial-NoAI' },
  'BY-NC-PO-NAI-NAN': { zh: 'GMPL-Modpack', en: 'GMPL-Modpack' },
  'BY-NC-NR-NAI-NAN': { zh: 'GMPL-Personal-Modifiable', en: 'GMPL-Personal-Modifiable' },
  'BY-NC-ND-NR-NAI-NAN': { zh: 'GMPL-PlayOnly', en: 'GMPL-PlayOnly' },
  CUSTOM: { zh: 'GMPL-Custom', en: 'GMPL-Custom' },
}

// Section 4 of each authoritative text is the source of truth, not the suffixes.
function readPermissions(code: string, text: string): Permissions {
  const sections = text.split(/^## 4\. /m)
  assert.equal(sections.length, 2, `${code}: missing or duplicate permission section`)
  const section = sections[1].split(/^## 5\. /m)[0]
  const rows = section.split('\n').filter((line) => line.startsWith('|')).slice(2)
  assert.equal(rows.length, keys.length, `${code}: unexpected permission table`)
  const result: Partial<Permissions> = {}
  for (const line of rows) {
    const row = line.match(/^\| [^|]+（([A-Z]+)） \| (允许|未授权) \|$/)
    assert(row, `${code}: unrecognized permission row: ${line}`)
    const key = row[1] as Right
    assert(keys.includes(key) && !(key in result), `${code}: invalid or duplicate permission ${key}`)
    result[key] = row[2] === '允许'
  }
  assert(keys.every((key) => key in result), `${code}: incomplete permission table`)
  return result as Permissions
}

function templateDefaults(notice: string): Permissions {
  const defaults = Array.from(notice.matchAll(/^([A-Z]+)=(YES|NO)\s/gm))
  assert.deepEqual(defaults.map((m) => m[1]), keys)
  assert(defaults.every((m) => m[2] === 'NO'), 'CUSTOM must not grant any option by default')
  return Object.fromEntries(keys.map((k) => [k, false])) as Permissions
}

function matrixDisplayName(code: string, permissions: Permissions) {
  const all = keys.every(key => permissions[key])
  const parts: string[] = []
  if (all) parts.push('Open')
  else {
    if (!permissions.M) parts.push('Original')
    else if (!permissions.R && !permissions.P) parts.push('Personal')
    else if (permissions.R && !permissions.P) parts.push('Standalone')
    else if (permissions.P && !permissions.R) parts.push('Modpack')
    else parts.push('Share')
    if (!permissions.C) parts.push('NonCommercial')
    else if (!permissions.F) parts.push('FreeAccess')
    if (!permissions.H && (permissions.R || permissions.P)) parts.push('NoRehosting')
    if (!permissions.AI) parts.push('NoAI')
    if (!permissions.AN) parts.push('NoAnthropic')
  }
  return `GMPL-${parts.join('-')}-${code}`
}

function writeJson(path: string, value: unknown) {
  writeFileSync(path, JSON.stringify(value, null, 2) + '\n')
}

// The bilingual draft gives this example in prose; the multilingual one has a scenario table.
function customDescription(tag: string) {
  const deed = readFileSync(`../licenses/custom/${version}/deed.${tag}.md`, 'utf8').replaceAll('`', '')
  const summary = deed.match(/^\*\*([^*\n]+YES[^*\n]+)\*\*/m)?.[1]
  const example = deed.match(/^\| ([^|]+ \| M \+ R \+ H \| [^|]+) \|$/m)?.[1]
    ?? deed.replaceAll('**', '').match(/^(?:例如，|For example, )[^\n]*?H=YES[。.]/m)?.[0]
  assert(summary && example, `Unknown CUSTOM Deed format: ${tag}`)
  return { summary, example }
}

type Entry = Pick<License, 'code' | 'zh' | 'en'>
const catalog: Entry[] = JSON.parse(readFileSync(`../templates/${version}/catalog.json`, 'utf8'))
const known = new Set(catalog.map(entry => entry.code))
for (const slug of readdirSync('../licenses')) {
  const source = join('../licenses', slug, version)
  if (!existsSync(source)) continue
  const noticePath = join(source, 'GMPL-NOTICE.txt')
  if (!existsSync(noticePath)) continue
  const code = readFileSync(noticePath, 'utf8').match(/\| GMPL-([A-Z0-9-]+)-1\.0\s*$/m)?.[1]
  if (!code || known.has(code) || code === 'CUSTOM') continue
  const description = (tag: string) => {
    const deed = readFileSync(join(source, `deed.${tag}.md`), 'utf8')
    const summary = deed.match(/^\*\*([^*\n]+)\*\*/m)?.[1] ?? `GMPL ${code} fixed permission combination.`
    return { summary, example: summary }
  }
  catalog.push({ code, zh: description('zh-hans'), en: description('en') })
  known.add(code)
}
catalog.push({ code: 'CUSTOM', zh: customDescription('zh-hans'), en: customDescription('en') })
assert.equal(new Set(catalog.map((entry) => entry.code)).size, catalog.length, 'Duplicate edition')

const editions = catalog.map(({ code, zh, en }) => {
  assert(/^(BY(-[A-Z]+)*|M\d{3}|CUSTOM)$/.test(code), 'Invalid edition code')
  const slug = code.toLowerCase()
  const id = `GMPL-${code}-${version}`
  const source = join('../licenses', slug, version)
  const target = join(output, slug, version)
  const files = documents(source, documentPattern)
  for (const file of requiredFiles) assert(files.includes(file), `${id}: missing ${file}`)
  const template = code === 'CUSTOM'
  const legal = readFileSync(join(source, 'legalcode.zh-hans.md'), 'utf8')
  const notice = readFileSync(join(source, 'GMPL-NOTICE.txt'), 'utf8')
  assert(legal.includes(id) && notice.includes(`GMPL-${code}-${version}`), id)
  const permissions = template ? null : readPermissions(code, legal)
  if (permissions) {
    // Stop the build if only one of the source documents was updated.
    const decisions = Array.from(notice.matchAll(/: (允许 \/ Granted|未授权 \/ Not granted)$/gm), (m) => m[1])
    assert.deepEqual(decisions, keys.map((k) => permissions[k] ? '允许 / Granted' : '未授权 / Not granted'),
      `${id}: notice and Chinese Legal Code disagree`)
  }
  const base = `${origin}/licenses/${slug}/${version}/`
  const docs = (lang: 'zh' | 'en') => {
    const deed = `${origin}/${lang}/licenses/${slug}/${version}/`
    return { deed, legalCode: deed + 'legalcode/' }
  }
  const license = {
    code, slug, version, id, zh, en, displayName: displayNames[code] ?? (permissions ? { zh: matrixDisplayName(code, permissions), en: matrixDisplayName(code, permissions) } : { zh: `GMPL-${code}`, en: `GMPL-${code}` }),
    kind: template ? 'template' : 'fixed',
    status: 'draft',
    authoritativeLanguage: 'zh-Hans',
    attributionRequired: true,
    workNoticeRequired: true,
    permissionNames: names,
    permissions,
    ...(template && {
      defaultPermissions: templateDefaults(notice),
      explicitGrantOnly: 'YES',
      missingUnclearOrContradictory: 'not granted',
    }),
    prerequisites: {
      H: { anyOf: ['R', 'P'] },
      F: { allOf: ['C'], anyOf: ['R', 'P'] },
    },
    links: {
      files: Object.fromEntries(files.map((file) => [file, base + file])),
      badge: base + 'badge.svg',
      json: base + 'license.json',
      noticeTemplate: base + 'GMPL-NOTICE.txt',
      authoritativeText: base + 'legalcode.zh-hans.md',
      zh: docs('zh'),
      en: docs('en'),
    },
  } satisfies License
  mkdirSync(target, { recursive: true })
  for (const file of files) copyFileSync(join(source, file), join(target, file))
  writeBadges(license, target)
  writeJson(join(target, 'license.json'), license)
  return license
})

mkdirSync(join(output, version), { recursive: true })
writeJson(join(output, version, 'index.json'), editions)
const indexes = join('docs', version)
if (existsSync(join('..', indexes))) {
  mkdirSync(join('public', indexes), { recursive: true })
  for (const file of documents(join('..', indexes), /^index\.[a-z0-9-]+\.md$/i)) {
    copyFileSync(join('..', indexes, file), join('public', indexes, file))
  }
}
console.log(`GMPL ${version}: generated ${editions.length} license records and original documents`)

import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import {
  emptyPermissions, filesBase, licenses, matchLicense, normalize, rights,
} from '../src/data.ts'

const origin = 'https://license.glossmod.com'
const fixed = licenses.filter((l) => l.kind === 'fixed')

test('all editions have stable JSON, attribution and byte-identical localizations', () => {
  const catalog = JSON.parse(readFileSync('../templates/1.0/catalog.json', 'utf8'))
  assert.deepEqual(fixed.filter(({ code }) => catalog.some((entry: { code: string }) => entry.code === code))
    .map(({ code, zh, en }) => ({ code, zh, en })), catalog)
  assert.equal(new Set(licenses.map((l) => l.id)).size, licenses.length)
  assert.equal(licenses.length, 175)
  assert.equal(licenses.filter((l) => /^M\d{3}$/.test(l.code)).length, 160)
  assert.equal(licenses.find((l) => l.code === 'BY')?.displayName?.zh, 'GMPL-Open')
  assert.equal(licenses.find((l) => l.code === 'BY')?.displayName?.en, 'GMPL-Open')
  assert.equal(licenses.find((l) => l.code === 'CUSTOM')?.displayName?.zh, 'GMPL-Custom')
  assert.equal(licenses.find((l) => l.code === 'CUSTOM')?.displayName?.en, 'GMPL-Custom')
  for (const l of licenses) {
    const base = filesBase(l)
    assert.equal(l.id, `GMPL-${l.code}-1.0`)
    assert.equal(base, `/licenses/${l.code.toLowerCase()}/1.0/`)
    assert.equal(l.status, 'draft')
    assert.equal(l.attributionRequired, true)
    assert.equal(l.workNoticeRequired, true)
    assert.equal(l.authoritativeLanguage, 'zh-Hans')
    assert.equal(l.links.authoritativeText, origin + base + 'legalcode.zh-hans.md')
    assert.equal(l.links.json, origin + base + 'license.json')
    assert.equal(l.links.noticeTemplate, origin + base + 'GMPL-NOTICE.txt')
    assert.deepEqual(JSON.parse(readFileSync(`public${base}license.json`, 'utf8')), l)
    for (const lang of ['zh', 'en'] as const) {
      assert.equal(l.links[lang].deed, `${origin}/${lang}${base}`)
      assert.equal(l.links[lang].legalCode, `${origin}/${lang}${base}legalcode/`)
      const deed = readFileSync(`..${base}deed.${lang === 'zh' ? 'zh-hans' : 'en'}.md`, 'utf8')
        .replace(/\*\*|`/g, '')
      assert(deed.includes(l[lang].summary), l.id + ' ' + lang + ' summary')
      assert(deed.includes(l[lang].example), l.id + ' ' + lang + ' example')
    }
    const files = readdirSync('..' + base).filter((f) => /^(deed\.|legalcode\.|GMPL-NOTICE\.)/.test(f))
    assert.deepEqual(Object.keys(l.links.files).sort(), files.sort())
    for (const file of files) {
      assert.equal(l.links.files[file], origin + base + file)
      assert.deepEqual(readFileSync('public' + base + file), readFileSync('..' + base + file))
    }
  }
})

test('all eight rights agree with both Legal Codes and the bilingual notice for each fixed license', () => {
  for (const l of fixed) {
    const p = l.permissions
    assert(p)
    assert.deepEqual(Object.keys(p).sort(), [...rights].sort())
    const source = '..' + filesBase(l)
    const zh = readFileSync(source + 'legalcode.zh-hans.md', 'utf8')
    const en = readFileSync(source + 'legalcode.en.md', 'utf8')
    const notice = readFileSync(source + 'GMPL-NOTICE.txt', 'utf8')
    const rows = notice.split('\n').filter((row) => /: (允许|未授权) \/ /.test(row))
    assert.equal(rows.length, 8)
    rights.forEach((r, i) => {
      const status = p[r] ? '允许' : '未授权'
      const translation = p[r] ? 'Granted' : 'Not granted'
      assert(zh.includes(`（${r}） | ${status} |`), l.id + r)
      assert(en.includes(` (${r}) | ${translation} |`), l.id + r)
      assert(rows[i].endsWith(`: ${status} / ${translation}`), l.id + r)
    })
    assert.deepEqual(normalize(p), p)
    if (/^M\d{3}$/.test(l.code)) assert.deepEqual(matchLicense(p).permissions, p)
    else assert.equal(matchLicense(p).id, l.id)
  }
})

test('available translated tables and notices agree with the Chinese grants', () => {
  for (const l of licenses) {
    const base = '..' + filesBase(l)
    for (const file of Object.keys(l.links.files)) {
      const tag = file.match(/^GMPL-NOTICE\.(.+)\.txt$/)?.[1]
      if (!tag) continue
      const dictionary = `../templates/${l.version}/i18n/${tag}.json`
      if (!existsSync(dictionary)) continue
      const { allow, deny, rights: names } = JSON.parse(readFileSync(dictionary, 'utf8'))
      const notice = readFileSync(base + file, 'utf8')
      const legal = readFileSync(base + `legalcode.${tag}.md`, 'utf8')
      const deed = readFileSync(base + `deed.${tag}.md`, 'utf8')
      for (const key of rights) {
        const context = `${l.id} ${tag} ${key}`
        if (l.kind === 'template') {
          assert(notice.includes(`\n${key}=NO `), context)
          assert(legal.includes(`| **${key}** · ${names[key][0]} | ${names[key][1]} | ${names[key][2]} |`), context)
          continue
        }
        const decision = l.permissions![key] ? allow : deny
        const suffix = tag === 'zh-hans' ? `（${key}）` : ` (${key})`
        assert(legal.includes(`| ${names[key][0]}${suffix} | ${decision} |`), context)
        assert(deed.includes(`| **${key}** · ${names[key][0]} | ${decision} |`), context)
        assert(notice.includes(`\n${key} · ${names[key][0]}: ${decision}\n`), context)
      }
    }
  }
})

test('CUSTOM is a template, not an author selection; unselected options grant nothing', () => {
  const custom = licenses.find((l) => l.code === 'CUSTOM')
  assert(custom)
  assert.equal(custom.kind, 'template')
  assert.equal(custom.permissions, null)
  assert.deepEqual(custom.defaultPermissions, emptyPermissions())
  assert.equal(custom.explicitGrantOnly, 'YES')
  assert.equal(custom.missingUnclearOrContradictory, 'not granted')
  const template = readFileSync('..' + filesBase(custom) + 'GMPL-NOTICE.txt', 'utf8')
  for (const key of rights) assert(template.includes(`\n${key}=NO `))
})

test('the selector never substitutes a broader or narrower license, across all 256 combinations', () => {
  for (let bits = 0; bits < 256; bits++) {
    const p = emptyPermissions()
    rights.forEach((r, i) => { p[r] = Boolean(bits & (1 << i)) })
    const expected = fixed.find((l) => rights.every((r) => l.permissions?.[r] === p[r]))
    assert.equal(matchLicense(p).code, expected?.code ?? 'CUSTOM')
    const normalized = normalize(Object.freeze(p))
    assert.deepEqual(normalized, {
      ...p,
      H: p.H && (p.P || p.R),
      F: p.F && p.C && (p.P || p.R),
    })
    assert.deepEqual(normalize(normalized), normalized)
  }
})

test('friendly names are aliases and never alter canonical IDs or permissions', () => {
  for (const license of licenses) {
  assert.match(license.id, /^GMPL-(?:BY(?:-[A-Z]+)*|M\d{3}|CUSTOM)-1\.0$/)
    assert.ok(license.displayName)
    assert.notEqual(license.displayName.zh, license.code)
    assert.notEqual(license.displayName.en, license.code)
  }
  const by = licenses.find((license) => license.code === 'BY')!
  assert.deepEqual(by.permissions, licenses.find((license) => license.id === 'GMPL-BY-1.0')!.permissions)
  assert.equal(matchLicense(by.permissions!).id, 'GMPL-BY-1.0')
})

test('commercial use is not paid distribution; AI is not Anthropic eligibility', () => {
  const by = licenses.find((l) => l.code === 'BY')!.permissions!
  assert(rights.every((r) => by[r]))
  assert.equal(matchLicense({ ...by, C: false, F: false }).code, 'BY-NC')
  assert.equal(matchLicense({ ...by, F: false }).code, 'BY-NF')
  assert.equal(matchLicense({ ...by, AI: false }).code, 'BY-NAI')
  assert.equal(matchLicense({ ...by, AN: false }).code, 'BY-NAN')
  assert.match(matchLicense({ ...by, AI: false, AN: false }).code, /^M\d{3}$/)
  assert.equal(matchLicense({ ...emptyPermissions(), M: true, P: true, H: true }).code, 'BY-NC-PO-NAI-NAN')
  assert.equal(matchLicense(emptyPermissions()).code, 'BY-NC-ND-NR-NAI-NAN')
})

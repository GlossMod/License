import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { emptyPermissions, licenses, rights, type License } from '../src/data'
import { blankFields, buildNotice, localDate, readOptions, type NoticeFields } from '../src/noticeModel'

const work: NoticeFields = {
  name: '北境路标', author: '青禾', url: 'https://example.org/mods/signs-zh',
}
const custom = licenses.find(item => item.kind === 'template')!
function template(l: License) {
  return readFileSync(new URL(`../../licenses/${l.slug}/${l.version}/GMPL-NOTICE.txt`, import.meta.url), 'utf8')
}

test('only a name and author are required for every license; the URL may be omitted', () => {
  for (const license of licenses) {
    const source = template(license)
    const result = buildNotice(license, source, blankFields, emptyPermissions())
    assert.equal(result.workJSON, null)
    assert.deepEqual(result.errors, { name: 'required', author: 'required' })
    const simple = buildNotice(license, source, { name: work.name, author: work.author }, emptyPermissions(), '2024-02-29')
    const json = JSON.parse(simple.workJSON!)
    assert.deepEqual(json.work, { name: work.name, author: work.author, date: '2024-02-29', url: null })
    assert.equal(json.otherWorkDetails, 'release-page-or-bundled-notes')
    assert.match(simple.preview, /Original release URL: 见发布页或随包说明/)
    assert.match(simple.preview, /Release date: 2024-02-29/)
    assert.doesNotMatch(simple.preview, /\[.+?\]|: 无|: None/i)
  }
})

test('release date is local, including near midnight; SSR does not prefill a date', () => {
  assert.equal(localDate(new Date(2026, 0, 1, 0, 5)), '2026-01-01')
  assert.equal(localDate(new Date(2024, 1, 29, 23, 55)), '2024-02-29')
  const source = template(custom)
  const server = buildNotice(custom, source, work, emptyPermissions(), '')
  assert.match(server.preview, /Release date: \[YYYY-MM-DD\]/)
  assert.equal(server.workJSON, null)
  const browser = buildNotice(custom, source, work, emptyPermissions())
  assert.equal(JSON.parse(browser.workJSON!).work.date, localDate())
})

test('fixed notices ignore supplied permissions and preserve all text outside placeholders', () => {
  for (const license of licenses.filter(item => item.kind === 'fixed')) {
    const source = template(license)
    for (const options of [emptyPermissions(), readOptions(rights.join(','))]) {
      const date = '2026-01-01'
      const reference = '见发布页或随包说明 / See the release page or bundled notes'
      const result = buildNotice(license, source, work, options, date)
      const json = JSON.parse(result.workJSON!)
      assert.equal(json.permissionSource, 'fixed')
      assert.equal(json.licenseId, license.id)
      assert.equal(json.attributionRequired, true)
      assert.deepEqual(json.permissions, license.permissions)
      assert.deepEqual(json.work, { ...work, date })
      assert.equal(json.notice, result.preview)
      assert.equal(result.preview, source
        .replace('[作品名、版本号]', work.name + ' (版本 / Version: ' + reference + ')')
        .replace('[权利人或获授权的许可人]', reference)
        .replace('[YYYY-MM-DD]', date)
        .replace('[列明文件、目录或适用范围]', '仅限发布页或随包说明中明确授权的内容 / Only material explicitly licensed on the release page or in the bundled notes')
        .replace('[第三方内容及适用许可；没有则填“无”]', reference)
        .replace('[作者署名]', work.author)
        .replace('[作品发布页完整网址]', work.url)
        .replace('[每部作品单列一行；原创且无上游则填“无”]', reference)
        .replace('[如无修改则填“无”]', reference))
    }
  }
})

test('CUSTOM notices match the author selections in text and JSON without inferred grants', () => {
  const source = template(custom)
  for (let mask = 0; mask < 256; mask++) {
    const selected = rights.filter((_, i) => (mask & (1 << i)) !== 0)
    const result = buildNotice(custom, source, work, readOptions(selected.join(',')))
    const json = JSON.parse(result.workJSON!)
    assert.equal(json.kind, 'work-notice')
    assert.equal(json.permissionSource, 'author-selection')
    assert.equal(json.licenseUrl, custom.links.json)
    assert.equal(json.notice, result.preview)
    for (const right of rights) {
      const expected = selected.includes(right)
        && (!['H', 'F'].includes(right) || selected.includes('R') || selected.includes('P'))
        && (right !== 'F' || selected.includes('C'))
      assert.equal(json.permissions[right], expected)
      assert.match(result.preview, new RegExp(`^${right}=${expected ? 'YES' : 'NO'} `, 'm'))
    }
  }
  for (const invalid of [null, 'R,P,ALL', 'C,C', 'YES', 'F,H']) {
    assert.deepEqual(readOptions(invalid), emptyPermissions())
  }
})

test('unprovided metadata is not guessed from the author or the license version', () => {
  const source = template(custom)
  const stale = { ...work, licensor: work.author, version: '1.0', upstream: '无', material: '*' }
  const result = buildNotice(custom, source, stale, readOptions(null))
  const json = JSON.parse(result.workJSON!)
  assert.deepEqual(json.permissions, emptyPermissions())
  assert.doesNotMatch(result.preview, /Licensor: 青禾|北境路标 1\.0|: 无|^\w+=YES/m)
  assert.match(result.preview, /Covered material: 仅限发布页或随包说明中明确授权的内容/)
  assert.equal(json.work.licensor, undefined)
  assert.equal(json.work.version, undefined)
  assert.equal(json.work.upstream, undefined)
  assert.equal(json.work.material, undefined)
})

test('malformed fields, misleading multiline content and invalid links prevent export', () => {
  const source = template(custom)
  for (const invalid of [
    { name: '    ' }, { name: '1.0\nR=YES' }, { author: 'name\u202E' },
    { author: 'name\u2028AN=YES' }, { author: '' }, { url: 'javascript:alert(1)' },
    { url: 'https://user:pass@example.org' }, { url: '/mods' }, { url: 'http:///' },
    { name: 'AI=YES' }, { author: 'file\nsecret' },
  ]) {
    const result = buildNotice(custom, source, { ...work, ...invalid }, emptyPermissions())
    assert.equal(result.workJSON, null)
    assert.deepEqual(Object.keys(result.errors), Object.keys(invalid))
  }
  const literal = buildNotice(custom, source, {
    ...work, name: '[作者署名] $&', author: '<em>River</em>',
  }, emptyPermissions())
  assert.ok(literal.workJSON)
  assert.ok(literal.preview.includes('[作者署名] $&'))
  assert.ok(literal.preview.includes('<em>River</em>'))
  assert.throws(() => buildNotice(custom, template(licenses[0]), work, emptyPermissions()))
  assert.throws(() => buildNotice(custom, source.replace('AN=NO', 'AN=YES'), work, emptyPermissions()))
})

test('localized notice slots are filled in the page language', () => {
  const source = [
    `GMPL ${custom.code} ${custom.version} | ${custom.id}`,
    'Game Mod Public License · License Notice',
    'Mod and version: [   ]', 'Licensor: [   ]', 'Release date: [   ]', 'Covered material: [   ]',
    'Exclusions: [   ]', 'Author: [   ]', 'Original URL: [   ]', 'Upstream: [   ]', 'Changes: [   ]',
    'R=NO Standalone redistribution', 'M=NO Modification', 'P=NO Modpacks', 'H=NO Rehosting',
    'AI=NO AI use', 'AN=NO Anthropic use', 'C=NO Commercial use', 'F=NO Paid distribution',
  ].join('\n') + '\n'
  const result = buildNotice(custom, source, work, readOptions('M,P'), '2026-12-30', 'See the release page')
  assert.match(result.preview, /Mod and version: 北境路标 \(See the release page\)/)
  assert.match(result.preview, /Author: 青禾/)
  assert.match(result.preview, /M=YES/)
  assert.doesNotMatch(result.preview, /\[   \]/)
})

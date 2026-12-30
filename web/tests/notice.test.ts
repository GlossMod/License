import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { emptyPermissions, licenses, rights, type License } from '../src/data'
import { blankFields, buildNotice, readOptions, type NoticeFields } from '../src/noticeModel'

const work: NoticeFields = {
  name: '北境路标', version: '1.2', licensor: '青禾', date: '2024-02-29',
  material: 'lang/zh.json', exclusions: 'Northern Signs',
  author: '青禾', url: 'https://example.org/mods/signs-zh',
  upstream: 'Northern Signs, River, https://example.org/mods/signs\nFonts, North, https://example.org/font',
  changes: '青禾翻译了路标文本',
}
const custom = licenses.find(item => item.kind === 'template')!
function template(l: License) {
  return readFileSync(new URL(`../../licenses/${l.slug}/${l.version}/GMPL-NOTICE.txt`, import.meta.url), 'utf8')
}

test('all blank previews preserve the source templates; incomplete notices cannot be exported', () => {
  for (const license of licenses) {
    const source = template(license)
    const result = buildNotice(license, source, blankFields, emptyPermissions())
    assert.equal(result.preview, source)
    assert.equal(result.workJSON, null)
    assert.deepEqual(Object.keys(result.errors), Object.keys(blankFields))
  }
})

test('fixed notices ignore supplied permissions and preserve all text outside placeholders', () => {
  for (const license of licenses.filter(item => item.kind === 'fixed')) {
    const source = template(license)
    for (const options of [emptyPermissions(), readOptions(rights.join(','))]) {
      const result = buildNotice(license, source, work, options)
      const json = JSON.parse(result.workJSON!)
      assert.equal(json.permissionSource, 'fixed')
      assert.equal(json.licenseId, license.id)
      assert.equal(json.attributionRequired, true)
      assert.deepEqual(json.permissions, license.permissions)
      assert.deepEqual(json.work, work)
      assert.equal(json.notice, result.preview)
      assert.equal(result.preview, source
        .replace('[作品名、版本号]', work.name + ' ' + work.version)
        .replace('[权利人或获授权的许可人]', work.licensor)
        .replace('[YYYY-MM-DD]', work.date)
        .replace('[列明文件、目录或适用范围]', work.material)
        .replace('[第三方内容及适用许可；没有则填“无”]', work.exclusions)
        .replace('[作者署名]', work.author)
        .replace('[作品发布页完整网址]', work.url)
        .replace('[每部作品单列一行；原创且无上游则填“无”]', work.upstream)
        .replace('[如无修改则填“无”]', work.changes))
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

test('upstream credits require a work and author alongside one release URL per line', () => {
  const source = template(custom)
  const url = 'https://example.org/mods/signs'
  for (const upstream of [
    '北境路标，青禾，' + url, '北境路标、青禾；' + url, 'Signs,River,' + url,
    'Signs River ' + url, url + ' | Signs | River', '无', 'None',
  ]) {
    const result = buildNotice(custom, source, { ...work, upstream }, emptyPermissions())
    assert.ok(result.workJSON, upstream)
  }
  for (const upstream of [
    url, '，； · 【】 ' + url, 'Signs, , ' + url, '青禾 ' + url, url + ' | River',
    'Signs, River ' + url + ' ' + url, work.upstream + '\n，…… ' + url,
  ]) {
    const result = buildNotice(custom, source, { ...work, upstream }, emptyPermissions())
    assert.equal(result.errors.upstream, 'upstream', upstream)
    assert.equal(result.workJSON, null)
  }
})

test('malformed fields, misleading multiline content and invalid links prevent export', () => {
  const source = template(custom)
  for (const invalid of [
    { name: '    ' }, { version: '1.0\nR=YES' }, { author: 'name\u202E' },
    { licensor: 'name\u2028AN=YES' }, { date: '2026-02-29' }, { url: 'javascript:alert(1)' },
    { url: 'https://user:pass@example.org' }, { url: '/mods' }, { url: 'http:///' },
    { upstream: 'missing URL' }, { upstream: work.upstream + '\nR=YES https://example.org' },
    { changes: 'AI=YES' }, { material: 'file\nsecret' },
  ]) {
    const result = buildNotice(custom, source, { ...work, ...invalid }, emptyPermissions())
    assert.equal(result.workJSON, null)
    assert.deepEqual(Object.keys(result.errors), Object.keys(invalid))
  }
  const literal = buildNotice(custom, source, {
    ...work, name: '[作者署名] $&', author: '<em>River</em>', upstream: '无',
  }, emptyPermissions())
  assert.ok(literal.workJSON)
  assert.ok(literal.preview.includes('[作者署名] $& 1.2'))
  assert.ok(literal.preview.includes('<em>River</em>'))
  assert.throws(() => buildNotice(custom, template(licenses[0]), work, emptyPermissions()))
  assert.throws(() => buildNotice(custom, source.replace('AN=NO', 'AN=YES'), work, emptyPermissions()))
})

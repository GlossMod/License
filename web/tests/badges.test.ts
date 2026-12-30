import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { badgeDeed, badgePath } from '../src/badge'
import { emptyPermissions, filesBase, licenses, normalize, rights, type License, type Permissions } from '../src/data'

const origin = 'https://license.glossmod.com'
const custom = licenses.find((l) => l.kind === 'template')!

function readBadge(item: License, selection?: Permissions) {
  const path = badgePath(item, selection)
  const svg = readFileSync('public' + path, 'utf8')
  assert(svg.includes(`<title id="title">${item.displayName?.en} · GMPL ${item.code} ${item.version} - Attribution required</title>`))
  assert(svg.includes(`>GMPL ${item.version}</text>`))
  assert.equal(svg.match(/\bhref=/g)?.length, 1)
  assert(svg.includes(`<a href="${origin}${badgeDeed(item, 'zh', selection)}" target="_blank" rel="noopener noreferrer">`))
  assert.doesNotMatch(svg, /<script|<image|<foreignObject|<style|@font-face|url\(|\son\w+=/i)
  return svg
}

test('every base badge uses its own edition code and points to its Deed', () => {
  for (const item of licenses) {
    const path = filesBase(item) + 'badge.svg'
    assert.equal(badgePath(item), path)
    assert.equal(item.links.badge, origin + path)
    assert.equal(badgeDeed(item, 'en'), '/en' + filesBase(item))
    assert.equal(badgeDeed(item, 'zh'), '/zh' + filesBase(item))
    const svg = readBadge(item)
    const abbreviations = Array.from(svg.matchAll(/<text [^>]+y="34"[^>]*>([A-Z]+)<\/text>/g), (m) => m[1])
    if (item.kind === 'fixed') {
      if (item.code.split('-').length > 3) {
        assert.deepEqual(abbreviations, [])
        assert(svg.includes(item.displayName!.en))
        assert(svg.includes(`GMPL ${item.code} ${item.version}`))
      } else {
        assert.deepEqual(abbreviations, item.code.split('-'))
        assert(svg.includes('>BY</text>'))
      }
      assert.equal(badgePath(item, emptyPermissions()), path)
      assert.equal(badgeDeed(item, 'jp', emptyPermissions()), '/jp' + filesBase(item))
    } else {
      assert.deepEqual(abbreviations, ['BY', 'CUSTOM'])
      assert.doesNotMatch(svg, /YES|=NO/)
      assert.notEqual(badgePath(item, emptyPermissions()), path)
      assert.equal(badgeDeed(item, 'zh', emptyPermissions()), '/zh' + filesBase(item) + '?options=')
    }
  }
})

test('CUSTOM materializes each valid combination once; invalid dependencies never add grants', () => {
  const variants = new Map<string, string>()
  for (let mask = 0; mask < 256; mask++) {
    const p = emptyPermissions()
    rights.forEach((right, i) => { p[right] = Boolean(mask & (1 << i)) })
    const normalized = normalize(p)
    const path = badgePath(custom, p)
    const options = rights.filter((r) => normalized[r]).join(',')
    assert.equal(path, badgePath(custom, normalized))
    assert.equal(badgeDeed(custom, 'en', p), '/en' + filesBase(custom) + '?options=' + options)
    if (variants.has(path)) {
      assert.equal(variants.get(path), options)
      continue
    }
    variants.set(path, options)
    const svg = readBadge(custom, p)
    assert(svg.includes('>CUSTOM</text>'))
    const cells = Array.from(svg.matchAll(/aria-label="([A-Z]+)=(YES|NO)">([\s\S]*?)<\/text>([^\n]*)/g))
    assert.equal(cells.length, 8)
    rights.forEach((r, i) => {
      const state = normalized[r] ? 'YES' : 'NO'
      const [, label, status, symbol, text] = cells[i]
      assert.equal(label, r)
      assert.equal(status, state)
      assert(symbol.endsWith('>' + r))
      assert(text.includes(`>${state}</text>`))
    })
  }
  assert.equal(variants.size, 160)
  const files = readdirSync('public' + filesBase(custom)).filter((file) => /^badge-.*\.svg$/.test(file))
  assert.deepEqual(files.map((file) => filesBase(custom) + file).sort(), [...variants.keys()].sort())
})

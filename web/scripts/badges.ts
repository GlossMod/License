import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { badgeDeed, badgePath, badgeSelection } from '../src/badge'
import { rights as badgeRights } from '../src/permissions'
import type { License, Permissions, Right } from '../src/data'

const ink = '#111'
const paper = '#fff'

function text(x: number, y: number, label: string, size = 13, fill = paper) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" stroke="none">${label}</text>`
}

// A small-size, monochrome version of the same GM cube as the site icon.
const cube = `<g transform="translate(20 7)" fill="${ink}" stroke="${ink}" stroke-width="1.2">
  <path d="M16 .4l8 4.5-8 4.7-8-4.7Z"/>
  <path d="M.6 9.4l4-2.3 10.3 6v4.5l-10.8-6v10.3l7.2 4.1v-3.5l-3.6-2.1v-3.1l7.3 4.2v9.9L.6 23Z"/>
  <path d="M17 13.1l10.4-6 4 2.3V23l-3.7 2.2V13.4l-5.2 3v11.8l-3.6 2.1V19L17 17.9Z"/>
</g>`

const box = '<path d="M0-10 9-5V5L0 10-9 5V-5ZM-9-5l9 5 9-5M0 0v10M-4.5-7.5l9 5"/>'
const symbols: Record<string, string> = {
  BY: `<g stroke="none" fill="${ink}"><circle cy="-6" r="4.6"/><path d="M-9 8V6a9 7 0 0 1 18 0v2q-9 5-18 0Z"/></g>`,
  NC: '<path d="M0-11v22M5.5-6.5C3-10-6-9-6-4.3S6-1 6 4.2s-9 6-12 2.4"/>',
  ND: '<path d="m-9 9 1.2-5L5.8-9.6l4.1 4.1L-3.8 8ZM3-6.8l4.1 4.1"/>',
  NR: `<path fill="${ink}" stroke-width="1.6" d="M-10 8Q-10-3 1-4v-5l10 8L1 7V2Q-6 2-10 8Z"/>`,
  NP: box,
  PO: box,
  NH: '<path d="M-6 6a5 5 0 0 1-.5-10 7 7 0 0 1 13.4 1A4.6 4.6 0 0 1 6 6Z"/>',
  NF: '<rect x="-11" y="-6.5" width="22" height="13" rx="1.8"/><circle r="3.3"/><path d="M-7.5 0h.2M7.3 0h.2"/>',
  NAI: '<rect x="-7" y="-7" width="14" height="14" rx="2"/><path d="M-3-10v3M3-10v3M-3 7v3M3 7v3M-10-3h3M-10 3h3M7-3h3M7 3h3"/><rect x="-2" y="-2" width="4" height="4"/>',
  NAN: text(0, 5, 'AN', 15, ink),
  CUSTOM: `<path d="M-9-6H9M-9 0H9M-9 6H9"/><g fill="${paper}"><circle cx="3" cy="-6" r="2.4"/><circle cx="-4" r="2.4"/><circle cx="4" cy="6" r="2.4"/></g>`,
}

function symbol(code: string, x: number) {
  assert(Object.hasOwn(symbols, code), `Unknown GMPL badge symbol: ${code}`)
  const slash = code.startsWith('N')
    ? `<path d="M-11-11 11 11" stroke="${paper}" stroke-width="4.5"/><path d="M-11-11 11 11" stroke-width="2.8"/>`
    : ''
  return `<g transform="translate(${x} 23)" stroke="${ink}" stroke-width="2.4" fill="none">
    ${symbols[code]}${slash}<circle r="16.5" stroke-width="2.8"/>
    ${text(0, 34, code, code === 'CUSTOM' ? 12 : 13)}
  </g>`
}

function choice(key: Right, yes: boolean, index: number) {
  const x = 23 + (index % 4) * 46
  const y = index < 4 ? 12 : 41
  const mark = yes
    ? `<circle r="6.5" fill="${ink}"/><path d="m-3 0 2.2 2.3 4-4.5" stroke="${paper}"/>`
    : `<circle r="5.6" stroke="${ink}"/><path d="M-2-2 2 2M-2 2 2-2" stroke="${ink}"/>`
  const state = yes ? 'YES' : 'NO'
  return `<g transform="translate(${x} ${y})" aria-label="${key}=${state}">
    <g transform="translate(-10 0)" fill="none" stroke-width="1.8">${mark}</g>
    ${text(8, 4.5, key, 13, ink)}${text(0, 17, state, 11, ink)}
  </g>`
}

function svg(item: License, permissions?: Permissions) {
  const selected = badgeSelection(item, permissions)
  const codes = item.kind === 'template' ? ['BY', 'CUSTOM'] : item.code.split('-')
  const compact = item.kind === 'fixed' && codes.length > 3
  let edge = 72
  const icons = compact ? '' : codes.map(code => {
    const width = code === 'CUSTOM' ? 64 : 44
    edge += width
    return symbol(code, edge - width / 2)
  }).join('\n')
  const compactAlias = item.displayName?.en || `GMPL ${item.code}`
  const compactInfo = compact ? `<text x="190" y="25" font-size="13" fill="${paper}" textLength="220" lengthAdjust="spacingAndGlyphs">${compactAlias}</text>
    <text x="190" y="45" font-size="10" fill="#bbb" textLength="220" lengthAdjust="spacingAndGlyphs">GMPL ${item.code} ${item.version}</text>` : ''
  const board = selected ? `<g transform="translate(${edge + 2} 0)">
    <rect y="3" width="184" height="58" rx="3" fill="${paper}"/>
    <path d="M46 6v52M92 6v52M138 6v52M4 32h176" stroke="#c8c8c8"/>
    ${badgeRights.map((r, i) => choice(r, selected.includes(r), i)).join('\n')}
  </g>` : ''
  const width = edge + (selected ? 190 : compact ? 238 : 4)
  const href = new URL(badgeDeed(item, 'zh', permissions), item.links.json).href
  const detail = selected
    ? badgeRights.map(r => r + '=' + (selected.includes(r) ? 'YES' : 'NO')).join(', ')
    : item.kind === 'template' ? 'Template; see the work notice for permissions' : item.en.summary
  const alias = item.displayName?.en ? item.displayName.en + ' · ' : ''
  const title = `${alias}GMPL ${item.code} ${item.version} - Attribution required`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="64" viewBox="0 0 ${width} 64" role="img" aria-labelledby="title description" font-family="Arial, Helvetica, sans-serif" font-weight="700" text-anchor="middle" stroke-linejoin="round" stroke-linecap="round">
  <title id="title">${title}</title>
  <desc id="description">${detail.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</desc>
  <a href="${href}" target="_blank" rel="noopener noreferrer">
    <rect x="1" y="1" width="${width - 2}" height="62" rx="6" fill="${ink}" stroke="${paper}" stroke-width="2"/>
    <path fill="${paper}" d="M4 44V7q0-3 3-3H${edge - 3}q3 0 3 3v37Z"/>
    <path stroke="#aaa" stroke-width="1.3" d="M72 9v29"/>
    ${cube}${text(37, 57, 'GMPL ' + item.version, 12)}
    ${icons}${compactInfo}
    ${board}
  </a>
</svg>
`
}

export function writeBadges(item: License, target: string) {
  function save(p?: Permissions) {
    writeFileSync(join(target, basename(badgePath(item, p))), svg(item, p))
  }
  save()
  if (item.kind !== 'template') return
  for (let mask = 0; mask < 2 ** badgeRights.length; mask++) {
    const values = badgeRights.map((r, i) => [r, Boolean(mask & (1 << i))] as const)
    const p = Object.fromEntries(values) as Permissions
    // Only materialize combinations whose prerequisites are all satisfied.
    if (badgeSelection(item, p)!.length === values.filter(([, yes]) => yes).length) save(p)
  }
}

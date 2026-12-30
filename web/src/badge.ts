import type { License } from './data'
import type { Locale } from './labels'
import { normalize, rights, type Permissions, type Right } from './permissions'

export function badgeSelection(item: License, permissions?: Permissions): Right[] | undefined {
  if (item.kind !== 'template' || !permissions) return undefined
  const valid = normalize(permissions)
  return rights.filter(key => valid[key] === true)
}

export function badgePath(item: License, permissions?: Permissions) {
  const selected = badgeSelection(item, permissions)
  const suffix = selected ? '-' + (selected.join('-').toLowerCase() || 'none') : ''
  return `/licenses/${item.slug}/${item.version}/badge${suffix}.svg`
}

export function badgeDeed(item: License, lang: Locale, permissions?: Permissions) {
  const selected = badgeSelection(item, permissions)
  return `/${lang}/licenses/${item.slug}/${item.version}/` + (selected ? '?options=' + selected.join(',') : '')
}

import { emptyPermissions, normalize, rights, type License, type Permissions, type Right } from './data'

export const blankFields = { name: '', author: '', url: '' }

export type NoticeFields = typeof blankFields
export type Field = keyof NoticeFields
type Issue = 'required' | 'url' | 'invalid'

export function localDate(now = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function readOptions(input: string | null): Permissions {
  const result = emptyPermissions()
  if (!input) return result
  for (const key of input.split(',')) {
    if (!rights.includes(key as Right) || result[key as Right]) return emptyPermissions()
    result[key as Right] = true
  }
  return normalize(result)
}

function validUrl(value: string) {
  if (!/^https?:\/\/[^\s/]/i.test(value) || /[\s\\]/.test(value)) return false
  try {
    const url = new URL(value)
    return !!url.hostname && !url.username && !url.password
  } catch {
    return false
  }
}

function validate(field: Field, value: string): Issue | undefined {
  if (!value) return field === 'url' ? undefined : 'required'
  // An inserted line, bidi override or second set of options could obscure the actual grant.
  if (/[\p{Cc}\p{Zl}\p{Zp}\u202A-\u202E\u2066-\u2069]/u.test(value)
    || /\b(?:R|M|P|H|AI|AN|C|F)\s*=\s*(?:YES|NO)\b/i.test(value)) return 'invalid'
  if (field === 'url' && !validUrl(value)) return 'url'
}

export function buildNotice(
  license: License, template: string, input: Partial<NoticeFields>, options: Permissions, date = localDate(),
  referenceText = '见发布页或随包说明 / See the release page or bundled notes',
) {
  const defaultReference = '见发布页或随包说明 / See the release page or bundled notes'
  if (!template.startsWith(`GMPL ${license.code} ${license.version} | ${license.id}\n`)) {
    throw new Error('Mismatched GMPL notice template')
  }
  const work = { name: input.name?.trim() ?? '', author: input.author?.trim() ?? '', url: input.url?.trim() ?? '' }
  const errors: Partial<Record<Field, Issue>> = {}
  for (const key of Object.keys(blankFields) as Field[]) {
    const issue = validate(key, work[key])
    if (issue) errors[key] = issue
  }

  const permissions = license.kind === 'template' ? normalize(options) : license.permissions
  if (!permissions) throw new Error('Incomplete fixed license')
  if (license.kind === 'template') {
    const seen = new Set<Right>()
    template = template.replace(/^([A-Z]+)=NO /gm, (row, key: Right) => {
      if (!rights.includes(key) || seen.has(key)) throw new Error('Invalid CUSTOM option')
      seen.add(key)
      return permissions[key] ? `${key}=YES` : row
    })
    if (seen.size !== rights.length) throw new Error('Missing CUSTOM option')
  }

  const reference = referenceText
  const nameVersion = referenceText === defaultReference
    ? `${work.name} (版本 / Version: ${reference})`
    : `${work.name} (${reference})`
  const scopeReference = referenceText === defaultReference
    ? '仅限发布页或随包说明中明确授权的内容 / Only material explicitly licensed on the release page or in the bundled notes'
    : reference
  const replacements = new Map<string, string | undefined>([
    ['[作品名、版本号]', errors.name ? undefined : nameVersion],
    ['[权利人或获授权的许可人]', reference],
    ['[YYYY-MM-DD]', date],
    ['[列明文件、目录或适用范围]', scopeReference],
    ['[第三方内容及适用许可；没有则填“无”]', reference],
    ['[作者署名]', errors.author ? undefined : work.author],
    ['[作品发布页完整网址]', errors.url ? undefined : work.url || reference],
    ['[每部作品单列一行；原创且无上游则填“无”]', reference],
    ['[如无修改则填“无”]', reference],
  ])
  const values = [
    replacements.get('[作品名、版本号]'), replacements.get('[权利人或获授权的许可人]'),
    replacements.get('[YYYY-MM-DD]'), replacements.get('[列明文件、目录或适用范围]'),
    replacements.get('[第三方内容及适用许可；没有则填“无”]'), replacements.get('[作者署名]'),
    replacements.get('[作品发布页完整网址]'), replacements.get('[每部作品单列一行；原创且无上游则填“无”]'),
    replacements.get('[如无修改则填“无”]'),
  ]
  const markers = ['[作品名、版本号]', '[权利人或获授权的许可人]', '[YYYY-MM-DD]', '[列明文件、目录或适用范围]',
    '[第三方内容及适用许可；没有则填“无”]', '[作者署名]', '[作品发布页完整网址]',
    '[每部作品单列一行；原创且无上游则填“无”]', '[如无修改则填“无”]']
  // Localized notice files use nine identical [   ] slots; generated fallbacks use [[field]] markers.
  let preview: string
  if (template.includes('[[name]]')) {
    const byField: Record<string, string | undefined> = {
      name: values[0], licensor: values[1], date: values[2], material: values[3], exclusions: values[4],
      author: values[5], url: values[6], upstream: values[7], changes: values[8],
    }
    preview = template.replace(/\[\[([a-z]+)\]\]/g, (_, key: string) => byField[key] ?? `[[${key}]]`)
  } else if ((template.match(/\[ {3}\]/g) ?? []).length >= values.length) {
    let index = 0
    preview = template.replace(/\[ {3}\]/g, () => values[index++] ?? '[   ]')
    replacements.clear()
  } else {
    // A single pass keeps user text literal, even when it contains $& or another placeholder.
    preview = template.replace(/\[[^\]\n]+\]/g, tag => {
      const value = replacements.get(tag)
      if (!replacements.delete(tag)) throw new Error('Unexpected notice placeholder')
      return value || tag
    })
  }
  if (template.includes('[[name]]')) replacements.clear()
  if (replacements.size) throw new Error('Incomplete notice template')

  const workJSON = !date || Object.keys(errors).length ? null : JSON.stringify({
    kind: 'work-notice',
    licenseId: license.id,
    licenseUrl: license.links.json,
    legalCode: license.links.zh.legalCode,
    licenseStatus: license.status,
    authoritativeLanguage: license.authoritativeLanguage,
    attributionRequired: license.attributionRequired,
    permissionSource: license.kind === 'template' ? 'author-selection' : 'fixed',
    permissions,
    work: { ...work, url: work.url || null, date },
    otherWorkDetails: 'release-page-or-bundled-notes',
    notice: preview,
  }, null, 2) + '\n'
  return { preview, errors, workJSON }
}

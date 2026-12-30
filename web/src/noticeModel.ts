import { emptyPermissions, normalize, rights, type License, type Permissions, type Right } from './data'

export const blankFields = {
  name: '', version: '', licensor: '', date: '', material: '', exclusions: '',
  author: '', url: '', upstream: '', changes: '',
}

export type NoticeFields = typeof blankFields
export type Field = keyof NoticeFields
type Issue = 'required' | 'url' | 'upstream' | 'date' | 'invalid'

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
  if (!value) return 'required'
  const lines = field === 'upstream' ? value.split('\n') : [value]
  // An inserted line, bidi override or second set of options could obscure the actual grant.
  if (lines.some(line => /[\p{Cc}\p{Zl}\p{Zp}\u202A-\u202E\u2066-\u2069]/u.test(line)
    || /\b(?:R|M|P|H|AI|AN|C|F)\s*=\s*(?:YES|NO)\b/i.test(line))) return 'invalid'
  if (field === 'url' && !validUrl(value)) return 'url'
  if (field === 'date') {
    const date = new Date(value)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(date.valueOf())
      || date.toISOString().slice(0, 10) !== value) return 'date'
  }
  if (field === 'upstream' && !/^(无|none|n\/a)$/i.test(value)) {
    for (const line of lines) {
      const urls = line.match(/https?:\/\/[^\s,，;；。、|｜]+/gi)
      if (urls?.length !== 1 || !validUrl(urls[0])) return 'upstream'
      const credits = line.replace(urls[0], ' ').split(/[\s,，;；、|｜/·：:]+/u)
        .filter(part => /[\p{L}\p{N}]/u.test(part))
      if (credits.length < 2) return 'upstream'
    }
  }
}

export function buildNotice(
  license: License, template: string, input: NoticeFields, options: Permissions,
) {
  if (!template.startsWith(`GMPL ${license.code} ${license.version} | ${license.id}\n`)) {
    throw new Error('Mismatched GMPL notice template')
  }
  const work = { ...input }
  const errors: Partial<Record<Field, Issue>> = {}
  for (const key of Object.keys(blankFields) as Field[]) {
    work[key] = work[key].trim()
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

  const replacements = new Map<string, Field[]>([
    ['[作品名、版本号]', ['name', 'version']],
    ['[权利人或获授权的许可人]', ['licensor']],
    ['[YYYY-MM-DD]', ['date']],
    ['[列明文件、目录或适用范围]', ['material']],
    ['[第三方内容及适用许可；没有则填“无”]', ['exclusions']],
    ['[作者署名]', ['author']],
    ['[作品发布页完整网址]', ['url']],
    ['[每部作品单列一行；原创且无上游则填“无”]', ['upstream']],
    ['[如无修改则填“无”]', ['changes']],
  ])
  // A single pass keeps user text literal, even when it contains $& or another placeholder.
  const preview = template.replace(/\[[^\]\n]+\]/g, tag => {
    const fields = replacements.get(tag)
    if (!fields) throw new Error('Unexpected notice placeholder')
    replacements.delete(tag)
    return fields.some(key => errors[key]) ? tag : fields.map(key => work[key]).join(' ')
  })
  if (replacements.size) throw new Error('Incomplete notice template')

  const workJSON = Object.keys(errors).length ? null : JSON.stringify({
    kind: 'work-notice',
    licenseId: license.id,
    licenseUrl: license.links.json,
    legalCode: license.links.zh.legalCode,
    licenseStatus: license.status,
    authoritativeLanguage: license.authoritativeLanguage,
    attributionRequired: license.attributionRequired,
    permissionSource: license.kind === 'template' ? 'author-selection' : 'fixed',
    permissions,
    work,
    notice: preview,
  }, null, 2) + '\n'
  return { preview, errors, workJSON }
}

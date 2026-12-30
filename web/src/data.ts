import catalog from '../public/licenses/1.0/index.json' with { type: 'json' }

export const rights = ['R', 'M', 'P', 'H', 'AI', 'AN', 'C', 'F'] as const
export type Right = (typeof rights)[number]
export type Permissions = Record<Right, boolean>

type Description = { summary: string; example: string }
type Documents = { deed: string; legalCode: string }

export interface License {
  code: string
  slug: string
  id: string
  version: string
  kind: 'fixed' | 'template'
  status: 'draft'
  authoritativeLanguage: 'zh-Hans'
  attributionRequired: true
  workNoticeRequired: true
  permissions: Permissions | null
  defaultPermissions?: Permissions
  zh: Description
  en: Description
  permissionNames: Record<Right, string>
  prerequisites: { H: { anyOf: string[] }; F: { allOf: string[]; anyOf: string[] } }
  explicitGrantOnly?: 'YES'
  missingUnclearOrContradictory?: 'not granted'
  links: {
    files: Record<string, string>
    json: string
    noticeTemplate: string
    authoritativeText: string
    zh: Documents
    en: Documents
  }
}

export const licenses = catalog as License[]

export function filesBase(license: License) {
  return `/licenses/${license.slug}/${license.version}/`
}

export function emptyPermissions(): Permissions {
  return { R: false, M: false, P: false, H: false, AI: false, AN: false, C: false, F: false }
}

// Remove impossible combinations; never infer permission to distribute or charge.
export function normalize(p: Permissions): Permissions {
  const distribution = p.R || p.P
  return { ...p, H: p.H && distribution, F: p.F && p.C && distribution }
}

export function matchLicense(p: Permissions): License {
  return licenses.find(({ permissions }) => permissions && rights.every((r) => permissions[r] === p[r]))
    ?? licenses.find((l) => l.kind === 'template')!
}

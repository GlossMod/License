import catalog from '../public/licenses/1.0/index.json' with { type: 'json' }

import { rights, type Right, type Permissions } from './permissions'
export { emptyPermissions, normalize, rights, type Right, type Permissions } from './permissions'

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
  /** Friendly display alias; the GMPL code and ID remain canonical. */
  displayName?: { zh: string; en: string }
  permissionNames: Record<Right, string>
  prerequisites: { H: { anyOf: string[] }; F: { allOf: string[]; anyOf: string[] } }
  explicitGrantOnly?: 'YES'
  missingUnclearOrContradictory?: 'not granted'
  links: {
    files: Record<string, string>
    badge: string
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

export function matchLicense(p: Permissions): License {
  return licenses.find(({ permissions }) => permissions && rights.every((r) => permissions[r] === p[r]))
    ?? licenses.find((l) => l.kind === 'template')!
}

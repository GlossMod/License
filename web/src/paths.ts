import { filesBase, licenses, type License } from './data'
import { labels, locales, type Locale } from './labels'

export const origin = 'https://license.glossmod.com'
export const languages = Object.keys(locales) as Locale[]
export const tag = (lang: Locale) => ({ ...localesAsTags, zh: 'zh-Hans', jp: 'ja', pt: 'pt-BR' })[lang]
const localesAsTags = Object.fromEntries(languages.map(l => [l, l])) as Record<Locale, string>
export const language = (code: string) => languages.find(l => tag(l).split('-')[0] === code.split('-')[0].toLowerCase())
export const licensePath = (lang: Locale, license: License) => '/' + lang + filesBase(license)
export const documentName = (item: License, lang: Locale, legal: boolean) => {
  const stem = legal ? 'legalcode.' : 'deed.'
  const name = stem + tag(lang).toLowerCase() + '.md'
  return item.links.files?.[name] || lang === 'zh' ? name : stem + 'en.md'
}

export function pageInfo(pathname: string) {
  const [, code, page, slug, version, view] = pathname.split('/')
  const lang = languages.find(l => l === code) ?? 'zh'
  const t = labels[lang]
  const item = page === 'licenses' ? licenses.find(l => l.slug === slug && l.version === version) : undefined
  const titles: Record<string, string> = { choose: t.choose, guide: t.guide, notice: t.notice }
  const title = item
    ? 'GMPL ' + item.code + ' ' + item.version + ' · ' + (view === 'legalcode' ? t.legal : view === 'json' ? t.machine + ' JSON' : t.deed)
    : 'GMPL · ' + (titles[page] || t.title)
  const description = item?.[lang === 'zh' ? 'zh' : 'en'].summary || t.intro
  return { title, description, lang, item, view }
}

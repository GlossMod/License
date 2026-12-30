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

const homeSeo: Record<Locale, { title: string; description: string }> = {
  zh: {
    title: 'GMPL 协议 - 专为游戏 Mod 创作者提供的许可证',
    description: 'GMPL（Game Mod Public License）是一个专门为游戏 Mod 创作者提供的授权许可证，让您能快捷的为您的作品设定许可范围，为您的作品声明主权。',
  },
  en: {
    title: 'GMPL - A License for Game Mod Creators',
    description: 'GMPL (Game Mod Public License) lets game mod creators quickly define how others may use their mods and clearly state their rights as creators.',
  },
  jp: {
    title: 'GMPL - ゲームMod制作者のためのライセンス',
    description: 'GMPL（Game Mod Public License）は、ゲームMod制作者向けのライセンスです。作品の利用をどこまで許可するかを簡単に設定し、制作者としての権利を明示できます。',
  },
  ko: {
    title: 'GMPL - 게임 모드 제작자를 위한 라이선스',
    description: 'GMPL(Game Mod Public License)은 게임 모드 제작자를 위한 라이선스입니다. 다른 사람이 내 모드를 사용할 수 있는 범위를 간편하게 정하고 제작자로서의 권리를 명확히 밝힐 수 있습니다.',
  },
  es: {
    title: 'GMPL - Licencia para creadores de mods de videojuegos',
    description: 'Con GMPL (Game Mod Public License), los creadores de mods de videojuegos pueden definir rápidamente qué usos permiten y dejar claros sus derechos sobre sus obras.',
  },
  fr: {
    title: 'GMPL - Une licence pour les créateurs de mods de jeux vidéo',
    description: 'Avec GMPL (Game Mod Public License), les créateurs de mods de jeux vidéo peuvent définir rapidement les usages autorisés et préciser leurs droits sur leurs créations.',
  },
  de: {
    title: 'GMPL - Die Lizenz für Entwickler von Spiele-Mods',
    description: 'Mit der GMPL (Game Mod Public License) legen Sie schnell fest, wie andere Ihre Spiele-Mods nutzen dürfen, und machen Ihre Rechte an Ihren Werken deutlich.',
  },
  pt: {
    title: 'GMPL - Licença para criadores de mods de jogos',
    description: 'Com a GMPL (Game Mod Public License), criadores de mods de jogos podem definir rapidamente quais usos permitem e deixar claros seus direitos sobre as próprias criações.',
  },
  ru: {
    title: 'GMPL - Лицензия для авторов игровых модов',
    description: 'GMPL (Game Mod Public License) позволяет авторам игровых модов быстро указать, как другие могут использовать их моды, и заявить о своих правах на них.',
  },
  it: {
    title: 'GMPL - Licenza per i creatori di mod per videogiochi',
    description: 'Con GMPL (Game Mod Public License), i creatori di mod per videogiochi possono definire rapidamente gli usi consentiti e dichiarare i propri diritti sulle opere.',
  },
  id: {
    title: 'GMPL - Lisensi untuk Kreator Mod Gim',
    description: 'GMPL (Game Mod Public License) membantu kreator mod gim menentukan batas penggunaan mod dengan cepat dan menyatakan hak atas karya mereka secara jelas.',
  },
}

export function pageInfo(pathname: string) {
  const [, code, page, slug, version, view] = pathname.split('/')
  const lang = languages.find(l => l === code) ?? 'zh'
  const t = labels[lang]
  const item = page === 'licenses' ? licenses.find(l => l.slug === slug && l.version === version) : undefined
  if (!page) return { ...homeSeo[lang], lang, item, view }
  const titles: Record<string, string> = { choose: t.choose, guide: t.guide, notice: t.notice }
  const title = item
    ? 'GMPL ' + item.code + ' ' + item.version + ' · ' + (view === 'legalcode' ? t.legal : view === 'json' ? 'JSON code' : t.deed)
    : 'GMPL · ' + (titles[page] || t.title)
  const description = item?.[lang === 'zh' ? 'zh' : 'en'].summary || t.intro
  return { title, description, lang, item, view }
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy, Download } from 'lucide-react'
import { badgeDeed, badgePath, badgeSelection } from './badge'
import { rights, type License, type Permissions } from './data'
import { labels, licenseName, type Locale } from './labels'
import { noticeLabels } from './noticeLabels'
import { origin } from './paths'
import './badge.css'

const captions = {
  zh: ['许可徽章', '复制'], en: ['License badge', 'Copy'], jp: ['ライセンスバッジ', 'コピー'],
  ko: ['라이선스 배지', '복사'], es: ['Insignia', 'Copiar'], fr: ['Badge', 'Copier'],
  de: ['Lizenzsymbol', 'Kopieren'], pt: ['Selo da licença', 'Copiar'], ru: ['Значок лицензии', 'Копировать'],
  it: ['Distintivo', 'Copia'], id: ['Lencana lisensi', 'Salin'],
}
export const badgeLabel = (lang: Locale) => captions[lang][0]

type Props = { item: License; lang: Locale; permissions?: Permissions }
type Format = 'HTML' | 'Markdown'

export function BadgeEmbed({ item, lang, permissions }: Props) {
  const path = badgePath(item, permissions)
  const deed = badgeDeed(item, lang, permissions)
  const selected = badgeSelection(item, permissions)
  const choices = selected ? ' · ' + rights.map(key => key + '=' + (selected.includes(key) ? 'YES' : 'NO')).join(' ') : ''
  const alias = licenseName(item, lang)
  const alt = (alias ? alias + ' · ' : '') + 'GMPL ' + item.code + ' ' + item.version + choices
  const svg = origin + path
  const url = origin + deed
  const code = {
    HTML: '<a rel="license" href="' + url + '"><img src="' + svg + '" alt="' + alt + '"></a>',
    Markdown: '[![' + alt + '](' + svg + ')](' + url + ')',
  }
  const [result, setResult] = useState<{text: string; ok: boolean}>()
  const t = noticeLabels[lang]
  const formats: Format[] = ['HTML', 'Markdown']
  async function copy(format: Format) {
    const text = code[format]
    try {
      await navigator.clipboard.writeText(text)
      setResult({text,ok:true})
    } catch {
      setResult({text,ok:false})
    }
  }
  const failed = result && !result.ok && formats.some(f => code[f] === result.text)
  return <div className="badge-embed">
    <Link className="badge-preview" to={deed} rel="license" title={labels[lang].deed}>
      <img src={path} alt={alt}/>
    </Link>
    <div className="badge-tools">
      {formats.map(format => {
        const copied = result?.ok && result.text === code[format]
        const Icon = copied ? Check : Copy
        return <button key={format} type="button" onClick={() => copy(format)}
          aria-label={captions[lang][1] + ' ' + format} data-copied={!!copied}>
          <Icon size={15}/>{captions[lang][1]} {format}
        </button>
      })}
      <a href={path} download={item.id + '-' + path.split('/').pop()} title={labels[lang].download + ' SVG'}
        aria-label={labels[lang].download + ' SVG'}><Download size={15}/>SVG</a>
    </div>
    <span role="status" className="sr-only">{result?.ok && formats.some(f => code[f] === result.text) && t.copied}</span>
    {failed && <label className="manual-copy">{t.clipboard}
      <textarea readOnly rows={4} onFocus={e => e.currentTarget.select()} value={result.text}/>
    </label>}
  </div>
}

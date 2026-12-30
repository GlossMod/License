import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Download, ExternalLink, FilePenLine } from 'lucide-react'
import { Marked } from 'marked'
import { filesBase, rights, type License } from './data'
import { readOptions } from './noticeModel'
import { documentName, language, licensePath, tag } from './paths'
import { labels, licenseName, type Locale } from './labels'
import { BadgeEmbed } from './BadgeEmbed'

const grants = import.meta.glob<string>('../../templates/1.0/i18n/*.json', {eager:true, import:'allow'})
const denials = import.meta.glob<string>('../../templates/1.0/i18n/*.json', {eager:true, import:'deny'})

export function toHtml(source: string, lang: Locale, item: License) {
  const dictionary = '../../templates/1.0/i18n/' + tag(lang).toLowerCase() + '.json'
  const yes = grants[dictionary] ?? (lang === 'zh' ? '允许' : 'Granted')
  const no = denials[dictionary] ?? (lang === 'zh' ? '未授权' : 'Not granted')
  const parser = new Marked({
    renderer: {
      tablecell(cell) {
        // Preserve the exact source wording for assistive technology and print.
        if (cell.header || (cell.text !== yes && cell.text !== no)) return false
        const state = cell.text === yes ? 'yes' : 'no'
        const text = this.parser.parseInline(cell.tokens)
        return '<td class="decision" data-state="' + state + '" title="' + labels[lang][state] + '">' +
          '<span class="mark ' + state + '" aria-hidden="true"></span><span class="sr-only">' + text + '</span></td>'
      },
    },
    walkTokens(token) {
      if (token.type !== 'link') return
      const doc = /^(deed|legalcode)\.([a-z-]+)\.md$/.exec(token.href)
      const locale = doc && language(doc[2])
      if (doc && locale) token.href = licensePath(locale,item) + (doc[1] === 'legalcode' ? 'legalcode/' : '')
      else if (token.href.startsWith('../../../')) token.href = '/' + lang + '/#compare'
      else if (token.href.startsWith('GMPL-NOTICE')) token.href = filesBase(item) + token.href
    },
  })
  // The page provides its own heading, document tabs and language menu.
  const content = source.trim().split(/\n\n+/).filter((part, i) =>
    !(i === 0 && part.startsWith('# ')) &&
    !(i < 5 && (part.includes('](../../../') || (part.match(/\]\((?:deed|legalcode)\.[a-z-]+\.md\)/g)?.length ?? 0) > 3)))
  return parser.parse(content.join('\n\n'), {async:false})
}

function Terms({ item, lang, legal, initial }: {item: License; lang: Locale; legal: boolean; initial?: string}) {
  const filename = documentName(item,lang,legal)
  const url = filesBase(item) + filename
  const [html,setHtml] = useState(initial)
  const [failed,setFailed] = useState(false)
  useEffect(() => {
    if (html !== undefined) return
    const controller = new AbortController()
    fetch(url,{signal:controller.signal}).then(res => {
      if (!res.ok) throw new Error(String(res.status))
      return res.text()
    }).then(text => {
      if (!text.startsWith('# GMPL ' + item.code + ' ' + item.version)) throw new Error('Unknown license')
      setHtml(toHtml(text,lang,item))
    }).catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [url,html,item,lang])
  if (failed) return <a href={url}>{filename} <ExternalLink size={15}/></a>
  if (!html) return <progress aria-label={filename}/>
  return <article className="document" lang={filename.endsWith('.en.md') ? 'en' : tag(lang)}
    dangerouslySetInnerHTML={{__html:html}}/>
}

export default function Reader({ item, lang, view, initial }: {
  item: License; lang: Locale; view: string; initial?: string
}) {
  const t = labels[lang]
  const base = licensePath(lang,item)
  const [query] = useSearchParams()
  const selection = item.kind === 'template' && query.getAll('options').length === 1
    ? readOptions(query.get('options')) : undefined
  const options = selection && rights.filter(r => selection[r]).join(',')
  const suffix = selection ? '?options=' + options : ''
  const legal = view === 'legalcode'
  const json = view === 'json'
  const filename = json ? 'license.json' : documentName(item,lang,legal)
  const raw = filesBase(item) + filename
  return <main className="wrap subpage reader">
    <Link className="back" to={'/' + lang + '/#compare'}><ArrowLeft size={16}/>{t.compare}</Link>
    <div className="between">
      <h1 className="page-title">{licenseName(item, lang)} <small className="license-code">GMPL {item.code} {item.version}</small></h1>
      <Link className="btn primary" to={'/' + lang + '/notice/?license=' + item.slug + (selection ? '&options=' + options : '')}><FilePenLine size={17}/>{t.create}</Link>
    </div>
    <p className="lead">{t.disclaimer}</p>
    <nav className="doc-tabs">
      <Link to={base + suffix} aria-current={!legal && !json ? 'page' : undefined}>{t.deed}</Link>
      <Link to={base + 'legalcode/' + suffix} aria-current={legal ? 'page' : undefined}>{t.legal}</Link>
      <Link to={base + 'json/' + suffix} aria-current={json ? 'page' : undefined}>JSON code</Link>
    </nav>
    <div className="file-links">
      <a href={raw} target="_blank" rel="noopener">{filename}<ExternalLink size={14}/></a>
      <a download={json ? item.id + '.json' : filename} href={raw}><Download size={15}/>{t.download}</a>
      <a href={filesBase(item) + 'GMPL-NOTICE.txt'} download><Download size={15}/>GMPL-NOTICE.txt</a>
      <Link to={licensePath(lang === 'zh' ? 'en' : 'zh',item) + (legal ? 'legalcode/' : json ? 'json/' : '') + suffix}>{lang === 'zh' ? 'English' : '简体中文'}</Link>
    </div>
    {!legal && !json && <BadgeEmbed item={item} lang={lang} permissions={selection}/>}
    {json ? <>
      <p>{item[lang === 'zh' ? 'zh' : 'en'].summary}</p>
      <pre className="json">{JSON.stringify(item,null,2)}</pre>
    </> : <Terms key={lang+raw} item={item} lang={lang} legal={legal} initial={initial}/>}
  </main>
}

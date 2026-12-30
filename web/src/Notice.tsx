import { useEffect, useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Check, Copy, Download, FileJson, FileText } from 'lucide-react'
import { filesBase, licenses, normalize, rights, type Permissions } from './data'
import type { Locale } from './labels'
import { noticeLabels } from './noticeLabels'
import { buildNotice, readOptions, type Field, type NoticeFields } from './noticeModel'
import { PermissionEditor } from './PermissionEditor'
import './notice.css'

const templates = import.meta.glob<string>('../../licenses/*/*/GMPL-NOTICE.txt', {
  query: '?raw', import: 'default', eager: true,
})

function download(text: string, format: 'txt' | 'json') {
  const a = document.createElement('a')
  const mime = format === 'txt' ? 'text/plain' : 'application/json'
  a.href = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }))
  a.download = 'GMPL-NOTICE.' + format
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

type NoticeProps = {
  lang: Locale
  fields: NoticeFields
  setFields: Dispatch<SetStateAction<NoticeFields>>
}

export default function Notice({ lang, fields, setFields }: NoticeProps) {
  const text = noticeLabels[lang]
  const [params, setParams] = useSearchParams()
  const [submitted, setSubmitted] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'success' | 'error'>('idle')
  const license = params.getAll('license').length === 1
    ? licenses.find(item => item.slug === params.get('license')) : undefined
  const options = readOptions(params.getAll('options').length === 1 ? params.get('options') : null)
  const notice = license && buildNotice(
    license, templates[`../../licenses/${license.slug}/${license.version}/GMPL-NOTICE.txt`], fields, options,
  )
  const legal = license && `/${lang}/licenses/${license.slug}/${license.version}/legalcode/`

  useEffect(() => { setCopyState('idle') }, [notice?.preview])

  function setLicense(slug: string, selected?: Permissions) {
    const next = new URLSearchParams()
    if (slug) next.set('license', slug)
    if (slug === 'custom' && selected) {
      const valid = normalize(selected)
      next.set('options', rights.filter(right => valid[right]).join(','))
    }
    setParams(next, { replace: true, preventScrollReset: true })
  }

  async function exportNotice(format: 'copy' | 'txt' | 'json') {
    if (!notice?.workJSON) {
      setSubmitted(true)
      const first = notice ? Object.keys(notice.errors)[0] : 'license'
      document.getElementById('notice-' + first)?.focus()
      return
    }
    if (format !== 'copy') {
      download(format === 'json' ? notice.workJSON : notice.preview, format)
      return
    }
    try {
      await navigator.clipboard.writeText(notice.preview)
      setCopyState('success')
    } catch {
      setCopyState('error')
    }
  }

  const messages = {
    required: text.required,
    url: text.invalidUrl,
    upstream: text.invalidUpstream,
    date: text.invalidDate,
    invalid: text.invalid,
  }
  function field(key: Field, label: string, placeholder = '') {
    const issue = submitted && notice?.errors[key]
    const hasHint = ['exclusions', 'changes', 'upstream', 'licensor'].includes(key)
    const props = {
      id: 'notice-' + key, name: key, value: fields[key], required: true,
      placeholder: hasHint ? undefined : placeholder,
      'aria-invalid': !!issue,
      'aria-describedby': issue ? 'error-' + key : hasHint ? 'hint-' + key : undefined,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.target.value
        setFields(previous => ({ ...previous, [key]: value }))
      },
    }
    return (
      <div className="notice-field">
        <label htmlFor={props.id}>{label}</label>
        {key === 'upstream' ? <textarea {...props} rows={2} /> :
          <input {...props} type={key === 'date' || key === 'url' ? key : 'text'} />}
        {issue && <small id={'error-' + key}>{messages[issue]}</small>}
        {hasHint && <span className="notice-hint" id={'hint-' + key}>{placeholder}</span>}
      </div>
    )
  }

  const title = text.title
  return (
    <main className="wrap subpage notice">
      <h1 className="page-title">{title}</h1>
      <p className="lead">{text.credits}</p>
      <div className="notice-layout">
        <form className="notice-form" onSubmit={event => event.preventDefault()}>
          <section>
            <div className="notice-heading">
              <h2><label htmlFor="notice-license">{text.license}</label></h2>
              <Link to={`/${lang}/choose/`}>{text.choose} <ArrowUpRight size={15} /></Link>
            </div>
            <select id="notice-license" value={license?.slug ?? ''} required onChange={e => setLicense(e.target.value)}>
              <option value="">{text.select}</option>
              {licenses.map(item => <option key={item.id} value={item.slug}>GMPL {item.code} {item.version}</option>)}
            </select>
            {license && <p className="notice-summary" lang={lang === 'zh' ? 'zh-Hans' : 'en'}>{license[lang === 'zh' ? 'zh' : 'en'].summary}</p>}
            {license?.kind === 'template' && (
              <PermissionEditor lang={lang} value={options} onChange={value => setLicense(license.slug, value)} />
            )}
          </section>
          <section>
            <h2>{text.details}</h2>
            <div className="notice-pair">
              {field('name', text.name, text.sample)}
              {field('version', text.version, '1.2.0')}
            </div>
            <div className="notice-pair">
              {field('licensor', text.licensor, text.licensorHint)}
              {field('date', text.date)}
            </div>
            {field('material', text.material, text.materialHint)}
            {field('exclusions', text.exclusions, text.exclusionsHint)}
          </section>
          <section>
            <h2>{text.sources}</h2>
            {field('author', text.author, text.authorHint)}
            {field('url', text.url, 'https://example.org/mods/signs')}
            {field('upstream', text.upstream, text.upstreamHint)}
            {field('changes', text.changes, text.changesHint)}
          </section>
        </form>
        <aside className="notice-output">
          <div className="notice-preview">
            <div className="notice-heading">
              <h2>{text.preview}</h2>
              <span>GMPL-NOTICE.txt</span>
            </div>
            {notice ? (
              <pre tabIndex={0} aria-label={title}>{notice.preview}</pre>
            ) : (
              <div className="notice-empty"><FileText size={34} strokeWidth={1.5} />{text.empty}</div>
            )}
            <div className="notice-actions">
              <button className="btn primary" type="button" disabled={!notice} onClick={() => exportNotice('copy')}>
                {copyState === 'success' ? <Check size={16} /> : <Copy size={16} />}
                {copyState === 'success' ? text.copied : text.copy}
              </button>
              <button className="btn secondary" type="button" disabled={!notice} onClick={() => exportNotice('txt')}>
                <Download size={16} />{text.txt}
              </button>
              <button className="btn secondary" type="button" disabled={!notice} onClick={() => exportNotice('json')}>
                <FileJson size={16} />{text.json}
              </button>
            </div>
          </div>
          <div role="status" className="notice-status">
            {copyState === 'error' && text.clipboard}
            {submitted && notice && !notice.workJSON && text.corrections}
          </div>
          {license && legal && (
            <div className="notice-legal">
              <p>{text.include}</p>
              <Link to={legal} target="_blank" rel="noopener">{text.read} <ArrowUpRight size={15} /></Link>
              <a href={filesBase(license) + 'legalcode.zh-hans.md'} download><Download size={15} /> {text.download}</a>
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}

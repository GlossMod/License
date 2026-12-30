import { useEffect, useState, useSyncExternalStore, type Dispatch, type SetStateAction } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Check, ChevronDown, Copy, Download, FileJson, FileText } from 'lucide-react'
import { filesBase, licenses, normalize, rights, type Permissions } from './data'
import { labels, licenseName, type Locale } from './labels'
import { noticeLabels } from './noticeLabels'
import { buildNotice, localDate, readOptions, type Field, type NoticeFields } from './noticeModel'
import { BadgeEmbed } from './BadgeEmbed'
import { PermissionEditor } from './PermissionEditor'
import './notice.css'

const templates = import.meta.glob<string>('../../licenses/*/*/GMPL-NOTICE.txt', {
  query: '?raw', import: 'default', eager: true,
})

const fileTags: Partial<Record<Locale, string>> = { zh: 'zh-hans', en: 'en', jp: 'ja', ko: 'ko', es: 'es', fr: 'fr', de: 'de', pt: 'pt-br', ru: 'ru', it: 'it', id: 'id' }
const references: Partial<Record<Locale, string>> = {
  zh: '见发布页或随包说明', en: 'See the release page or bundled notes', jp: '公開ページまたは同梱メモを参照', ko: '릴리스 페이지 또는 동봉 안내 참조',
  es: 'Consulte la página de publicación o las notas incluidas', fr: 'Voir la page de publication ou les notes jointes',
  de: 'Siehe Veröffentlichungsseite oder beiliegende Hinweise', pt: 'Consulte a página de publicação ou as notas incluídas',
  ru: 'См. страницу публикации или приложенные примечания', it: 'Vedi la pagina di pubblicazione o le note incluse', id: 'Lihat halaman rilis atau catatan yang disertakan',
}
const fieldNames: Partial<Record<Locale, Record<string, string>>> = {
  zh: { name: '作品名称 / Mod name', author: '作者署名 / Author', date: '发布日期 / Release date', url: '作品发布地址 / Original release URL', licensor: '许可人 / Licensor', material: '授权范围 / Covered material', exclusions: '排除内容及许可 / Exclusions and licenses', upstream: '上游作品、原作者及原址 / Upstream works, authors and URLs', changes: '修改者及改动 / Modifier and changes' },
  en: { name: 'Mod name', author: 'Author', date: 'Release date', url: 'Original release URL', licensor: 'Licensor', material: 'Covered files and directories', exclusions: 'Exclusions and third-party licenses', upstream: 'Upstream works, authors and original URLs', changes: 'Modifier, changes and release URL' },
  jp: { name: 'Mod名とバージョン', author: '作者', date: '公開日', url: '元の公開URL', licensor: '許諾者', material: '対象ファイルとディレクトリ', exclusions: '対象外のものと第三者のライセンス', upstream: '元となる作品、原作者と元の公開URL', changes: '改変者、変更点と改変版の公開URL' },
  ko: { name: 'Mod 이름과 버전', author: '저자', date: '공개일', url: '원본 공개 URL', licensor: '허가자', material: '대상 파일과 디렉터리', exclusions: '제외 항목 및 제3자 라이선스', upstream: '상위 작품, 원저자 및 원본 URL', changes: '수정자, 변경 내용 및 수정본 URL' },
  es: { name: 'Nombre y versión del mod', author: 'Autor', date: 'Fecha de publicación', url: 'URL de publicación original', licensor: 'Licenciante', material: 'Archivos y directorios cubiertos', exclusions: 'Exclusiones y licencias de terceros', upstream: 'Obras originales, autores y URL', changes: 'Modificador, cambios y URL' },
  fr: { name: 'Nom et version du mod', author: 'Auteur', date: 'Date de publication', url: 'URL de publication originale', licensor: 'Concédant', material: 'Fichiers et répertoires couverts', exclusions: 'Exclusions et licences tierces', upstream: 'Œuvres sources, auteurs et URL', changes: 'Modificateur, changements et URL' },
  de: { name: 'Mod-Name und Version', author: 'Urheber', date: 'Veröffentlichungsdatum', url: 'Ursprüngliche Veröffentlichungs-URL', licensor: 'Lizenzgeber', material: 'Erfasste Dateien und Verzeichnisse', exclusions: 'Ausnahmen und Lizenzen Dritter', upstream: 'Zugrunde liegende Werke, Urheber und URLs', changes: 'Bearbeiter, Änderungen und URL' },
  pt: { name: 'Nome e versão do mod', author: 'Autor', date: 'Data de publicação', url: 'URL de publicação original', licensor: 'Licenciante', material: 'Arquivos e diretórios abrangidos', exclusions: 'Exclusões e licenças de terceiros', upstream: 'Obras de origem, autores e URLs', changes: 'Modificador, alterações e URL' },
  ru: { name: 'Название и версия мода', author: 'Автор', date: 'Дата публикации', url: 'URL исходной публикации', licensor: 'Лицензиар', material: 'Охватываемые файлы и каталоги', exclusions: 'Исключения и лицензии третьих лиц', upstream: 'Исходные работы, авторы и URL', changes: 'Изменивший, изменения и URL' },
  it: { name: 'Nome e versione della mod', author: 'Autore', date: 'Data di pubblicazione', url: 'URL di pubblicazione originale', licensor: 'Licenziante', material: 'File e directory inclusi', exclusions: 'Esclusioni e licenze di terzi', upstream: 'Opere originali, autori e URL', changes: 'Modificatore, modifiche e URL' },
  id: { name: 'Nama dan versi mod', author: 'Kreator', date: 'Tanggal rilis', url: 'URL rilis asli', licensor: 'Pemberi lisensi', material: 'Berkas dan direktori yang dicakup', exclusions: 'Pengecualian dan lisensi pihak ketiga', upstream: 'Karya asal, kreator, dan URL', changes: 'Pengubah, perubahan, dan URL' },
}

function fallbackTemplate(license: (typeof licenses)[number], lang: Locale) {
  const t = labels[lang]
  const f = fieldNames[lang] ?? fieldNames.en!
  const lines = [`GMPL ${license.code} ${license.version} | ${license.id}`, `Game Mod Public License · ${noticeLabels[lang].title}`, '',
    `${f.name}: [[name]]`, `${f.licensor}: [[licensor]]`, `${f.date}: [[date]]`, `${f.material}: [[material]]`, `${f.exclusions}: [[exclusions]]`,
    `${f.author}: [[author]]`, `${f.url}: [[url]]`, `${f.upstream}: [[upstream]]`, `${f.changes}: [[changes]]`, '',
    `BY · ${lang === 'zh' ? '必须署名' : 'Attribution required'}`, `GMPL ${license.code} ${license.version}`, '']
  if (license.kind === 'template') lines.push(...rights.map(right => `${right}=NO    ${t[right]}`))
  else lines.push(...rights.map(right => `${right} · ${t[right]}: ${license.permissions?.[right] ? t.yes : t.no}`))
  lines.push('', `${references[lang] ?? references.en} · ${license.links.authoritativeText}`, 'Legal Code: legalcode.zh-hans.md')
  return lines.join('\n') + '\n'
}

function templateFor(license: (typeof licenses)[number], lang: Locale) {
  const tag = fileTags[lang]
  const base = `../../licenses/${license.slug}/${license.version}/`
  if (lang === 'zh' && templates[base + 'GMPL-NOTICE.txt']) return { text: templates[base + 'GMPL-NOTICE.txt'], file: 'GMPL-NOTICE.txt' }
  return { text: fallbackTemplate(license, lang), file: 'GMPL-NOTICE.' + (tag ?? 'en') + '.txt' }
}

function watchDate(update: () => void) {
  let timer: number
  function refresh() {
    window.clearTimeout(timer)
    const midnight = new Date()
    midnight.setHours(24, 0, 0, 0)
    timer = window.setTimeout(refresh, midnight.getTime() - Date.now())
    update()
  }
  refresh()
  document.addEventListener('visibilitychange', refresh)
  return () => {
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', refresh)
  }
}

function download(text: string, format: 'txt' | 'json', stem = 'GMPL-NOTICE') {
  const a = document.createElement('a')
  const mime = format === 'txt' ? 'text/plain' : 'application/json'
  a.href = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }))
  a.download = stem + '.' + format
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
  const [licenseSearch, setLicenseSearch] = useState('')
  const [licenseOpen, setLicenseOpen] = useState(false)
  // A prerendered document cannot know the visitor's date or time zone.
  const date = useSyncExternalStore(watchDate, localDate, () => '')
  const license = params.getAll('license').length === 1
    ? licenses.find(item => item.slug === params.get('license')) : undefined
  const template = license && templateFor(license, lang)
  const selectedLicenseLabel = license ? `${licenseName(license, lang)} · GMPL ${license.code} ${license.version}` : ''
  useEffect(() => {
    setLicenseSearch(selectedLicenseLabel)
    setLicenseOpen(false)
  }, [selectedLicenseLabel])
  const options = readOptions(params.getAll('options').length === 1 ? params.get('options') : null)
  const notice = license && template && buildNotice(
    license, template.text, fields, options, date, references[lang] ?? references.en,
  )
  const legal = license && `/${lang}/licenses/${license.slug}/${license.version}/legalcode/`
  const searchTerm = licenseSearch.trim().toLowerCase()
  const filteredLicenses = licenses.filter(item => {
    if (!searchTerm || searchTerm === selectedLicenseLabel.toLowerCase()) return true
    const name = licenseName(item, lang).toLowerCase()
    return [name, item.code.toLowerCase(), item.id.toLowerCase(), item[lang === 'zh' ? 'zh' : 'en'].summary.toLowerCase()].some(value => value.includes(searchTerm))
  }).slice(0, 60)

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
      download(format === 'json' ? notice.workJSON : notice.preview, format, template?.file.replace(/\.txt$/, '') ?? 'GMPL-NOTICE')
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
    invalid: text.invalid,
  }
  function field(key: Field, label: string, placeholder = '') {
    const issue = submitted && notice?.errors[key]
    return (
      <div className="notice-field">
        <label htmlFor={'notice-' + key}>{label}</label>
        <input id={'notice-' + key} name={key} value={fields[key]} required={key !== 'url'}
          type={key === 'url' ? 'url' : 'text'} placeholder={placeholder}
          aria-invalid={!!issue} aria-describedby={issue ? 'error-' + key : undefined}
          onChange={event => {
            const value = event.target.value
            setFields(previous => ({ ...previous, [key]: value }))
          }} />
        {issue && <small id={'error-' + key}>{messages[issue]}</small>}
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
            <div className="license-picker">
              <input id="notice-license-search" role="combobox" aria-label={text.license} aria-expanded={licenseOpen}
                aria-controls="notice-license-options" autoComplete="off" value={licenseSearch}
                placeholder={text.select} onFocus={() => setLicenseOpen(true)}
                onChange={event => { setLicenseSearch(event.target.value); setLicenseOpen(true) }}
                onKeyDown={event => {
                  if (event.key === 'Escape') { setLicenseSearch(selectedLicenseLabel); setLicenseOpen(false) }
                  if (event.key === 'Enter' && filteredLicenses[0]) { setLicense(filteredLicenses[0].slug); setLicenseOpen(false) }
                }} />
              <button type="button" className="license-picker-toggle" aria-label={text.select} onClick={() => setLicenseOpen(value => !value)}><ChevronDown size={17}/></button>
              {licenseOpen && <div id="notice-license-options" className="license-options" role="listbox">
                {!filteredLicenses.length && <div className="license-options-empty">{labels[lang].notFound}</div>}
                {filteredLicenses.map(item => <button type="button" role="option" aria-selected={item.slug === license?.slug} key={item.id}
                  onMouseDown={event => event.preventDefault()} onClick={() => { setLicense(item.slug); setLicenseOpen(false) }}>
                  <strong>{licenseName(item, lang)}</strong><small>GMPL {item.code} {item.version}</small>
                </button>)}
              </div>}
            </div>
            <select id="notice-license" className="notice-license-native" value={license?.slug ?? ''} required onChange={e => setLicense(e.target.value)} aria-hidden="true" tabIndex={-1}>
              <option value="">{text.select}</option>
              {licenses.map(item => <option key={item.id} value={item.slug}>{licenseName(item, lang)} · GMPL {item.code} {item.version}</option>)}
            </select>
            {license && <p className="notice-summary" lang={lang === 'zh' ? 'zh-Hans' : 'en'}>{license[lang === 'zh' ? 'zh' : 'en'].summary}</p>}
            {license?.kind === 'template' && (
              <details className="notice-options">
                <summary>{labels[lang].options} · {labels[lang].yes} {rights.filter(r => options[r]).length}/8 <ChevronDown size={16}/></summary>
                <PermissionEditor lang={lang} value={options} onChange={value => setLicense(license.slug, value)} />
              </details>
            )}
          </section>
          <section>
            <div className="notice-heading">
              <h2>{text.details}</h2>
              {date && <span className="notice-date">{text.date} <time dateTime={date}>{date}</time></span>}
            </div>
            {field('name', text.name, text.sample)}
            {field('author', text.author, text.authorHint)}
            {field('url', text.url, 'https://example.org/mods/signs')}
          </section>
        </form>
        <aside className="notice-output">
          {license && <BadgeEmbed lang={lang} item={license} permissions={options} />}
          <div className="notice-preview">
            {notice ? (
              <details>
                <summary className="notice-heading">
                  <FileText size={18} />{text.preview}
                  <span>{template?.file ?? 'GMPL-NOTICE.txt'}</span>
                  <ChevronDown size={16} />
                </summary>
                <pre tabIndex={0} aria-label={title}>{notice.preview}</pre>
              </details>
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

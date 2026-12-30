import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, FileJson, FilePenLine, Minus, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { licenses, type Right } from './data'
import { labels, licenseName, type Locale } from './labels'
import { licensePath } from './paths'
import { columns, explain } from './PermissionEditor'
import { badgePath } from './badge'
import { badgeLabel } from './BadgeEmbed'
import { Hint, Pop } from './ui'

type State = 'yes' | 'no' | 'custom'
const states: State[] = ['yes', 'no', 'custom']

function Mark({ value }: { value: State }) {
  const Icon = value === 'yes' ? Check : value === 'no' ? X : Minus
  return <span className={'mark ' + value}><Icon aria-hidden size={15} strokeWidth={3}/></span>
}

function Comparison({ lang }: { lang: Locale }) {
  const t = labels[lang]
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Partial<Record<Right, 'yes' | 'no'>>>({})
  const [page, setPage] = useState(0)
  const active = columns.filter(r => !!filters[r])
  const clear = () => { setFilters({}); setSearch('') }
  const cycleFilter = (right: Right) => {
    const current = filters[right]
    setFilters({ ...filters, [right]: current === undefined ? 'yes' : current === 'yes' ? 'no' : undefined })
  }
  const navigate = useNavigate()
  const items = licenses.filter(l => {
    const term = search.trim().toLowerCase().replace(/\s+/g, '-')
    const name = licenseName(l, lang).toLowerCase()
    return (l.id.toLowerCase().includes(term) || name.includes(term) || l[lang === 'zh' ? 'zh' : 'en'].summary.toLowerCase().includes(term))
      && active.every(r => l.permissions?.[r] === (filters[r] === 'yes'))
  })
  const pageSize = 25
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  const visibleItems = items.slice(page * pageSize, (page + 1) * pageSize)
  useEffect(() => { setPage(0) }, [search, JSON.stringify(filters)])
  return <section id="compare" className="wrap compare">
    <div className="between compare-top">
      <div className="section-name">
        <h2>{t.compare}</h2><span className="count" aria-live="polite">{items.length}</span>
      </div>
      <div className="tools">
        <div className="legend">
          {states.map(s => <span key={s}><Mark value={s}/>{t[s]}</span>)}
        </div>
        <label className="compare-search">
          <Search size={16} aria-hidden />
          <input type="search" value={search} aria-label={t.search} placeholder={t.search} onChange={event => setSearch(event.target.value)} />
        </label>
        <Pop label={t.filter} trigger={<button className={'btn secondary filter' + (search || active.length ? ' active' : '')}>
          <SlidersHorizontal size={16}/>{t.filter}{active.length > 0 && ' (' + active.length + ')'}
        </button>}>
          <div className="filters">
            <div className="between"><strong>{t.filter}</strong><button className="btn ghost" onClick={clear}><RotateCcw size={14}/>{t.clear}</button></div>
            <label className="search"><Search size={17}/><input type="search" aria-label={t.search} placeholder={t.search} value={search} onChange={e => setSearch(e.target.value)}/></label>
            {columns.map(r => <div className="filter-row" key={r}>
              <span>{t[r]}</span>
              <div role="group" aria-label={t[r]}>
                {(['any','yes','no'] as const).map(s => <button key={s}
                  aria-label={t[r] + ' · ' + t[s]} aria-pressed={(filters[r] ?? 'any') === s}
                  onClick={() => setFilters({ ...filters, [r]: s === 'any' ? undefined : s })}>
                  {s === 'any' ? t.any : <Mark value={s}/>}
                </button>)}
              </div>
            </div>)}
          </div>
        </Pop>
      </div>
    </div>
    <p className="required">{t.required}</p>
    <p className="license-alias-note">{lang === 'zh'
      ? 'GMPL-Open、GMPL-Personal 等是展示名称；法律文本和机器标识仍以 GMPL-BY… 代码为准。'
      : 'GMPL-Open, GMPL-Personal and similar names are display aliases; the legal text and machine identifier remain the GMPL-BY… code.'}</p>
    {(active.length > 0 || search) && <div className="chips">
      {search && <button onClick={() => setSearch('')}>{search} <X size={13}/></button>}
      {active.map(r => <button key={r} onClick={() => setFilters({...filters,[r]:undefined})}>{t[r]} · {t[filters[r]!]} <X size={13}/></button>)}
    </div>}
    <div className="matrix" tabIndex={0} role="region" aria-label={t.compare} data-total={items.length}>
      <table>
        <thead><tr>
          <th scope="col">{t.license}</th>
          <th scope="col" className="badge-column">{badgeLabel(lang)}</th>
          {columns.map(r => <th key={r} scope="col"><div className="right-filter">
            <Hint text={explain(lang,r)}><button className="right-name" aria-label={t[r]}>{t[r]}</button></Hint>
            <button className={'column-filter ' + (filters[r] ?? 'any')} aria-label={`${t[r]} · ${filters[r] ? t[filters[r]!] : t.any}`}
              aria-pressed={!!filters[r]} title={`${t[r]} · ${filters[r] ? t[filters[r]!] : t.any}`} onClick={() => cycleFilter(r)}>
              {filters[r] ? <Mark value={filters[r]!}/> : <Minus size={14} aria-hidden/>}
            </button>
          </div></th>)}
          <th scope="col"><span className="sr-only">{t.more}</span></th>
        </tr></thead>
        <tbody>
          {visibleItems.map(l => {
            const url = licensePath(lang, l)
            return <tr key={l.id} data-license={l.slug} onClick={event => {
              if (!(event.target as Element).closest('a')) navigate(url)
            }}>
              <th scope="row"><Link to={url}><span>{licenseName(l, lang)}</span></Link></th>
              <td className="badge-column">
                <Link to={url} rel="license" title={t.deed}>
                  <img src={badgePath(l)} alt={'GMPL ' + l.code + ' ' + l.version}/>
                </Link>
              </td>
              {columns.map(r => {
                const s = l.permissions ? (l.permissions[r] ? 'yes' : 'no') : 'custom'
                return <td key={r} data-right={r} data-state={s} title={t[r] + ' · ' + t[s]}>
                  <Mark value={s}/><span className="sr-only">{t[s]}</span>
                </td>
              })}
              <td><ChevronRight size={17} aria-hidden/></td>
            </tr>
          })}
        </tbody>
      </table>
    </div>
    <div className="pagination" aria-label={lang === 'zh' ? '许可分页' : 'License pages'}>
      <button className="btn secondary" type="button" aria-label={lang === 'zh' ? '上一页' : 'Previous page'} disabled={page === 0} onClick={() => setPage(value => Math.max(0, value - 1))}>{lang === 'zh' ? '上一页' : 'Previous'}</button>
      <span>{page + 1} / {pageCount}</span>
      <button className="btn secondary" type="button" aria-label={lang === 'zh' ? '下一页' : 'Next page'} disabled={page >= pageCount - 1} onClick={() => setPage(value => Math.min(pageCount - 1, value + 1))}>{lang === 'zh' ? '下一页' : 'Next'}</button>
    </div>
    {!items.length && <div className="empty">{t.notFound}<button className="btn ghost" onClick={clear}>{t.clear}</button></div>}
    <div className="compare-bottom">
      <Link to={'/' + lang + '/guide/'}>{t.guide}<ArrowRight size={16}/></Link>
      <a href="/licenses/1.0/index.json"><FileJson size={16}/>JSON code</a>
    </div>
  </section>
}

export default function Home({ lang }: { lang: Locale }) {
  const t = labels[lang]
  return <main>
    <section className="hero">
      <div className="wrap hero-in">
        <div className="hero-text">
          <h1><span className="brand-name">GMPL <span className="version">v1.0</span></span>
            <span className="full-name">{t.title}</span>
          </h1>
          <p>{t.intro}</p>
          <div className="actions">
            <Link className="btn primary" to={'/' + lang + '/choose/'}>{t.start}<ArrowRight size={18}/></Link>
            <Link className="btn secondary" to={'/' + lang + '/notice/'}><FilePenLine size={17}/>{t.create}</Link>
          </div>
        </div>
        <img className="emblem" width="300" height="300" alt="GlossMod" fetchPriority="high" src="/icon.png"/>
      </div>
    </section>
    <Comparison lang={lang}/>
  </main>
}

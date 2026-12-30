import { useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import * as Tooltip from '@radix-ui/react-tooltip'
import { Check, Github, Globe, Menu, Moon, Sun, X } from 'lucide-react'
import Home from './Home'
import Guide from './Guide'
import Notice from './Notice'
import FAQ from './FAQ'
import { blankFields } from './noticeModel'
import Reader from './Reader'
import { Choose } from './PermissionEditor'
import { labels, locales, type Locale } from './labels'
import { languages, origin, pageInfo, tag } from './paths'
import { Hint, Pop } from './ui'

const github = 'https://github.com/GlossMod/License'

function Header({ lang }: { lang: Locale }) {
  const location = useLocation()
  const [menu, openMenu] = useState(false)
  const t = labels[lang]
  const base = '/' + lang + '/'
  const nav = [
    [t.home,''], [t.compare,'#compare'], [t.choose,'choose/'], [t.notice,'notice/'], [t.guide,'guide/'], [t.faq,'faq/'],
  ]
  const current = location.pathname + location.hash
  const toggle = () => {
    const root = document.documentElement
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('gmpl-theme', root.dataset.theme) } catch { /* optional */ }
  }
  return <header>
    <div className="wrap header-in">
      <Link className="wordmark" to={base} onClick={() => openMenu(false)}>
        <img src="/icon.png" width="43" height="43" alt="GlossMod"/> GMPL
      </Link>
      <nav className={'main-nav' + (menu ? ' open' : '')} id="main-nav">
        {nav.map(([title,path]) => <Link key={path} to={base + path}
          onClick={() => openMenu(false)}
          aria-current={current === base + path ? 'page' : undefined}>{title}</Link>)}
      </nav>
      <div className="header-tools">
        <Pop label={t.language} trigger={<button className="icon-button" aria-label={t.language} title={t.language + ' · ' + locales[lang]}>
          <Globe size={20}/>
        </button>}>
          <div className="languages">
            {languages.map(code => <Link key={code} to={'/' + code + location.pathname.slice(lang.length + 1) + location.search + location.hash}
              lang={tag(code)} aria-current={lang === code ? 'true' : undefined}>
              {locales[code]}{code === lang && <Check size={16}/>}
            </Link>)}
          </div>
        </Pop>
        <Hint text={t.theme}><button className="icon-button" aria-label={t.theme} onClick={toggle}>
          <Moon size={20} className="moon"/><Sun size={20} className="sun"/>
        </button></Hint>
        <Hint text="GitHub"><a href={github} className="icon-button" aria-label="GitHub" target="_blank" rel="noopener">
          <Github size={20}/></a></Hint>
        <button className="icon-button hamburger" aria-label="Menu" aria-controls="main-nav" aria-expanded={menu} onClick={() => openMenu(!menu)}>
          {menu ? <X/> : <Menu/>}
        </button>
      </div>
    </div>
  </header>
}

export default function App({ initial }: {initial?: {path: string; html: string}}) {
  const { pathname, hash } = useLocation()
  const { lang, item, view = '', title, description } = pageInfo(pathname)
  const [fields, setFields] = useState(blankFields)
  const t = labels[lang]
  useEffect(() => {
    document.title = title
    document.documentElement.lang = tag(lang)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href',origin + pathname)
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', origin + pathname)
    const json = document.querySelector<HTMLLinkElement>('link[rel="alternate"][type="application/json"]')
    if (item) {
      const alternate = json ?? document.createElement('link')
      alternate.rel = 'alternate'
      alternate.type = 'application/json'
      alternate.href = item.links.json
      if (!json) document.head.append(alternate)
    } else json?.remove()
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => {
      const code = languages.find(l => tag(l) === link.getAttribute('hreflang'))
      if (code) link.setAttribute('href',origin + '/' + code + pathname.slice(lang.length + 1))
    })
    if (hash === '#compare') document.getElementById('compare')?.scrollIntoView()
    else window.scrollTo(0,0)
  }, [pathname, hash, title, description, lang, item])
  const notFound = <main className="wrap subpage"><h1>404</h1><Link to={'/' + lang + '/'}>{t.home}</Link></main>
  const reader = item ? <Reader item={item} lang={lang} view={view}
    initial={initial?.path === pathname ? initial.html : undefined}/> : notFound
  return <Tooltip.Provider delayDuration={220}>
    <Header key={lang} lang={lang}/>
    <Routes>
      <Route path={'/' + lang}>
        <Route index element={<Home lang={lang}/>}/>
        <Route path="choose" element={<Choose lang={lang}/>}/>
        <Route path="notice" element={<Notice lang={lang} fields={fields} setFields={setFields}/>}/>
        <Route path="guide" element={<Guide lang={lang}/>}/>
        <Route path="faq" element={<FAQ lang={lang}/>}/>
        <Route path="licenses/:code/:version" element={reader}/>
        <Route path="licenses/:code/:version/legalcode" element={reader}/>
        <Route path="licenses/:code/:version/json" element={reader}/>
      </Route>
      <Route path="*" element={notFound}/>
    </Routes>
    <footer><div className="wrap">
      <span>© 2026 <a href={github}>GlossMod</a>{lang === 'zh' && ' 版权所有'}</span>
      <div className="registrations" lang="zh-Hans">
        <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">沪ICP备2026003781号-2</a>
        <a href="https://beian.mps.gov.cn/#/query/webSearch?code=31011202023328" target="_blank" rel="noopener noreferrer">沪公网安备31011202023328号</a>
      </div>
    </div></footer>
  </Tooltip.Provider>
}

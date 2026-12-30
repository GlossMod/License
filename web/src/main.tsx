import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { language } from './paths'
import './style.css'

if (location.pathname === '/') {
  const locale = navigator.languages.map(language).find(Boolean) || 'en'
  location.replace('/' + locale + '/' + location.search + location.hash)
} else {
  const root = document.getElementById('root')!
  const article = root.querySelector('article.document')
  const initial = article ? {path: location.pathname, html: article.innerHTML} : undefined
  const app = <BrowserRouter><App initial={initial}/></BrowserRouter>
  if (root.querySelector('header') && !location.search && !location.hash) hydrateRoot(root,app)
  else createRoot(root).render(app)
}

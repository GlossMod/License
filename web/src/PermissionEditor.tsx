import { Link, useSearchParams } from 'react-router-dom'
import * as Switch from '@radix-ui/react-switch'
import { ArrowRight, BookOpen, RotateCcw, ShieldCheck } from 'lucide-react'
import { matchLicense, normalize, rights, type Permissions, type Right } from './data'
import { labels, licenseName, type Locale } from './labels'
import { badgeDeed } from './badge'
import { BadgeEmbed } from './BadgeEmbed'
import { readOptions } from './noticeModel'

export const columns: Right[] = ['R', 'M', 'P', 'H', 'C', 'F', 'AI', 'AN']

const details = {
  zh: {
    R: '单独提供文件，包括私发、群内分享与站外转载。',
    M: '汉化、移植或改模，包括仅供自己使用的修改。',
    P: '随整合包提供文件，不等于可以抽出单发。',
    H: '另设网盘或镜像下载源。须允许单独转载或整合包分发。',
    C: '用于营利性服务器或商业产品，不等于允许收费分发。',
    F: '售卖或付费下载。须同时允许商用和相应的分发方式。',
    AI: '将作品用于模型推理、训练、微调或评测，仍受主体条件限制。',
    AN: 'Anthropic 及关联方与其他使用者适用相同条件，不额外授予 AI 权限。未授权时，独立用户的有限例外见第 6 条。',
  },
  en: {
    R: 'Provide files separately, including private and group sharing.',
    M: 'Translate, port or edit the work, even for private use.',
    P: 'Include files in a pack. This does not cover sharing them separately.',
    H: 'Host another download or mirror. Requires R or P for the relevant distribution.',
    C: 'Use in a commercial product or for-profit server. This does not cover charging for files.',
    F: 'Sell files or require payment for access. Requires C and the relevant distribution right.',
    AI: 'Inference, training, fine-tuning or evaluation, subject to eligibility.',
    AN: 'Anthropic and affiliates are eligible on the same terms, without extra AI rights. See section 6 for the limited exception when excluded.',
  },
}

export function explain(lang: Locale, r: Right) {
  if (lang === 'zh' || lang === 'en') return details[lang][r]
  const t = labels[lang]
  const requires = r === 'H' ? ' · R / P' : r === 'F' ? ' · C + (R / P)' : ''
  return t[r] + ' (' + r + ')' + requires + ' · ' + t.legal + ' § ' + ({R:5, M:5, P:5, H:5, C:7, F:7, AI:6, AN:6})[r]
}

export function PermissionEditor({ value, onChange, lang }: {
  value: Permissions; onChange: (value: Permissions) => void; lang: Locale
}) {
  const t = labels[lang]
  return <div className="choices">
    {columns.map(r => {
      const disabled = (r === 'H' || r === 'F') && !normalize({ ...value, [r]: true })[r]
      return <label key={r} className={'option' + (disabled ? ' inactive' : '')}>
        <span><strong>{t[r]} <small>{r}</small></strong><span id={'option-' + r}>{explain(lang, r)}</span></span>
        <Switch.Root className="switch" aria-label={t[r]} aria-describedby={'option-' + r} checked={value[r]}
          disabled={disabled} onCheckedChange={checked => onChange(normalize({ ...value, [r]: checked }))}>
          <Switch.Thumb className="thumb" />
        </Switch.Root>
      </label>
    })}
  </div>
}

export function Choose({ lang }: { lang: Locale }) {
  const t = labels[lang]
  const [query, setQuery] = useSearchParams()
  const specified = query.getAll('options')
  // Only a fresh chooser uses the preset. Explicitly switching everything off is distinct.
  const value = readOptions(specified.length === 0 ? 'R,M,P,H' : specified.length === 1 ? specified[0] : null)
  function setValue(p: Permissions) {
    const selected = rights.filter(r => p[r]).join(',')
    setQuery({ options: selected }, { replace: true })
  }
  const license = matchLicense(value)
  const options = rights.filter(r => value[r])
  const dest = '/' + lang + '/notice/?license=' + license.slug +
    (license.kind === 'template' ? '&options=' + options.join(',') : '')
  return <main className="wrap subpage">
    <h1 className="page-title">{t.choose}</h1>
    <p className="lead">{t.required}</p>
    <div className="choose-layout">
      <section>
        <div className="between"><h2>{t.options}</h2>
          <button className="btn ghost" onClick={() => setQuery({}, { replace: true })}><RotateCcw size={15}/>{t.clear}</button>
        </div>
        <PermissionEditor lang={lang} value={value} onChange={setValue}/>
      </section>
      <aside className="match" aria-live="polite">
        <div className="match-label"><ShieldCheck size={20}/>{t.match}</div>
        <h2>{licenseName(license, lang)} <small className="license-code">GMPL {license.code} {license.version}</small></h2>
        <p lang={lang === 'zh' ? 'zh-Hans' : 'en'}>{license[lang === 'zh' ? 'zh' : 'en'].summary}</p>
        <dl>
          {[true,false].map(allowed => <div key={String(allowed)}>
            <dt>{allowed ? t.yes : t.no}</dt>
            <dd>{columns.filter(r => value[r] === allowed).map(r => t[r]).join(lang==='zh' ? '、' : ', ') || '–'}</dd>
          </div>)}
        </dl>
        <BadgeEmbed lang={lang} item={license} permissions={value}/>
        <div className="match-actions">
          <Link className="btn primary" to={dest}>{t.create}<ArrowRight size={17}/></Link>
          <Link className="btn secondary" to={badgeDeed(license,lang,value)}><BookOpen size={17}/>{t.deed}</Link>
        </div>
      </aside>
    </div>
  </main>
}

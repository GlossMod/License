import type { ReactNode } from 'react'
import { AlertTriangle, ArrowRight, ChevronDown, FileText, HelpCircle, Scale, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Locale } from './labels'
import './faq.css'

type FaqItem = { question: string; answer: ReactNode }
type FaqGroup = { id: string; title: string; items: FaqItem[] }
type FaqCopy = {
  title: string
  intro: string
  indexLabel: string
  reminderTitle: string
  reminder: string
  groups: FaqGroup[]
  note: ReactNode
  chooser: string
  guide: string
}

const zh: FaqCopy = {
  title: '常见问题',
  intro: '从选择许可到处理侵权，下面整理了使用 GMPL 时最常遇到的问题。具体权利和限制请始终以对应版本的法律文本为准。',
  indexLabel: '问题分类',
  reminderTitle: '先记住一件事',
  reminder: 'GMPL 只能授权你拥有或有权再授权的内容。原游戏、其他 Mod 和第三方素材的原许可不会因为附上 GMPL 而改变。',
  chooser: '打开许可选择器',
  guide: '查看发布指南',
  groups: [
    {
      id: 'start',
      title: '开始使用',
      items: [
        {
          question: '我能不能使用 GMPL？',
          answer: <p>可以。任何创作者都可以免费复制协议文本、徽章和声明模板，为自己有权授权的作品选择 GMPL。使用前请确认你是作品的权利人，或已经取得了足以作出该授权的许可。</p>,
        },
        {
          question: '如何使用 GMPL？',
          answer: <>
            <p>推荐按这个顺序操作：</p>
            <ol>
              <li>列出作品中由你创作、并且确实有权授权的文件。</li>
              <li>在 <Link to="../choose/">许可选择器</Link> 中选择版本，阅读许可摘要和法律文本。</li>
              <li>填写对应的 <code>GMPL-NOTICE.txt</code>，写明作品、版本、作者、原作者、来源地址和完整许可标识。</li>
              <li>在发布页显著展示署名、原址、主要限制和法律文本入口，并把声明与法律文本随包附上。</li>
            </ol>
          </>,
        },
        {
          question: '发布时必须写哪些信息？',
          answer: <p>至少要保留作者和每位原作者的署名、各自的作品发布地址、完整的 GMPL 类型与版本、主要限制，以及指向对应法律文本的入口。徽章可以帮助读者找到摘要，但不能替代授权声明。</p>,
        },
      ],
    },
    {
      id: 'terms',
      title: '许可与限制',
      items: [
        {
          question: 'GMPL 是否具有法律效力？',
          answer: <p>GMPL 是一组公开的许可条款，用来表达权利人允许和不允许的使用范围。它能否在特定争议中被执行，还取决于适用法律、权利归属、双方是否形成有效授权以及证据是否完整；网站不作任何司法管辖区的效力保证。摘要和翻译仅便于阅读，发生冲突时以对应版本的中文法律文本为准。正式发布或处理商业、跨境项目，建议先咨询知识产权律师。</p>,
        },
        {
          question: '有哪些限制？',
          answer: <p>所有 GMPL 类型都要求保留作者、原作者和作品原址。其余限制由标识决定，例如 <code>NC</code> 限制商业使用，<code>ND</code> 不允许修改，<code>NR</code> 不允许再分发文件，<code>NP</code>/<code>PO</code> 规定能否放入整合包，<code>NH</code> 限制另设下载源，<code>NF</code> 不允许收费取得文件，<code>NAI</code> 限制 AI 处理，<code>NAN</code> 排除 Anthropic 自用。CUSTOM 只有声明中明确写成 <code>YES</code> 的选项才获得授权。</p>,
        },
        {
          question: '能否修改、汉化、商用或放进整合包？',
          answer: <p>不能只看一个简称猜测答案。修改和汉化需要 <code>M</code>；再分发文件通常还要核对 <code>R</code>、<code>P</code> 或 <code>H</code>；商业使用看 <code>C</code>，收费分发还要满足 <code>F</code> 的前置条件。<code>ND</code> 连自用修改也不授权。请根据实际发布方式逐项核对法律文本，必要时使用 <Link to="../choose/">许可选择器</Link>。</p>,
        },
        {
          question: '作品可以用于 AI 吗？',
          answer: <p>看是否包含 <code>NAI</code>。有 <code>NAI</code> 时，不授权模型推理、训练、评测等 AI 处理；没有 <code>NAI</code> 时，仍要遵守署名、商业、分发等其他条件。<code>NAN</code> 是单独排除 Anthropic 及规定关联方自用的选项，不等同于全面禁止 AI。具体例外和定义请以第 6 节法律文本为准。</p>,
        },
      ],
    },
    {
      id: 'risk',
      title: '风险与维权',
      items: [
        {
          question: '使用 GMPL 时可能会遇到哪些问题？',
          answer: <ul><li>作品混入了原游戏、其他 Mod 或第三方素材，但发布者并没有再授权权利。</li><li>发布页面、压缩包和声明中的版本或许可标识不一致。</li><li>只放了徽章，没有附声明、署名、原址或法律文本。</li><li>平台规则、游戏 EULA 或当地强制性法律与计划中的发布方式冲突。</li><li>翻译文本被误当成优先版本，或 CUSTOM 的选项写得含糊。</li></ul>,
        },
        {
          question: '如果我的作品被侵权了，应该如何维权？',
          answer: <>
            <ol>
              <li>保存原始文件、创作记录、发布日期、许可声明、下载页面和侵权页面的截图或存档。</li>
              <li>对照你发布时的法律文本，确认对方的具体行为违反了哪一项限制，并整理权利链和作者署名证明。</li>
              <li>先通过平台的版权投诉或下架流程提交材料，也可以向对方发出清晰、克制的停止使用或补正通知。</li>
              <li>涉及商业损失、跨境争议或对方拒不处理时，尽快咨询律师，评估取证、公证、行政投诉或诉讼方案。</li>
            </ol>
            <p>GlossMod 只提供协议文本和工具，不是你的维权代理，也不能替你判断具体案件结果。</p>
          </>,
        },
        {
          question: 'GMPL 能替代游戏官方许可或其他第三方许可吗？',
          answer: <p>不能。GMPL 只适用于你有权授权的那一部分内容，不能覆盖原游戏资产、引擎、其他 Mod、字体、音乐、代码或平台服务条款。混合作品应分别保留各组成部分的原许可，并在发布说明中写清适用范围。</p>,
        },
      ],
    },
    {
      id: 'other',
      title: '其他',
      items: [
        {
          question: '旧版 GMPL 作品需要改成新版吗？',
          answer: <p>不需要自动改版。已经发布的作品仍按发布时采用的版本、声明和法律文本执行；如果要换版，应重新核对权限并明确告知接收者。许可版本、许可类型和 Mod 自身版本是三个独立概念。</p>,
        },
        {
          question: '我需要一个现有许可之外的组合怎么办？',
          answer: <p>不要自行拼接一个不存在的固定标识，也不要在固定版后加开关覆盖条款。请使用 CUSTOM，并在声明中逐项设置八项权限；默认全部未授权，只有明确写成 <code>YES</code> 的选项才开放。</p>,
        },
        {
          question: '看不懂条款，或者项目很重要怎么办？',
          answer: <p>先阅读 <Link to="../guide/">使用指南</Link> 和对应的法律文本，再把实际发布场景拆成“修改、单独分发、整合包、托管、商用、收费、AI”逐项核对。对于商业化、跨境、多人共有或权利链复杂的项目，交由知识产权律师审阅会更稳妥。</p>,
        },
      ],
    },
  ],
  note: <>本页面用于一般性说明，不构成法律意见。请以你采用的 GMPL 版本的法律文本和授权声明为准。</>,
}

const en: FaqCopy = {
  title: 'Frequently asked questions',
  intro: 'Answers to common questions about choosing, publishing and enforcing a GMPL license. The Legal Code for the version you adopt always controls.',
  indexLabel: 'Question groups',
  reminderTitle: 'One important reminder',
  reminder: 'GMPL can only license content that you own or are authorized to re-license. The original license for a game, another mod or third-party material does not change when you add GMPL.',
  chooser: 'Open license chooser',
  guide: 'Read the publishing guide',
  groups: [
    {
      id: 'start', title: 'Getting started', items: [
        { question: 'Can I use GMPL?', answer: <p>Yes. Anyone may copy the protocol text, badges and notice templates for free and choose GMPL for work they are entitled to license. Make sure you own the relevant rights or have permission to grant this license.</p> },
        { question: 'How do I use it?', answer: <><p>List the files you can license, choose a version in the <Link to="../choose/">license chooser</Link>, read its Deed and Legal Code, complete <code>GMPL-NOTICE.txt</code>, and publish the notice and matching Legal Code with clear attribution, source URLs, the full identifier and key restrictions.</p></> },
        { question: 'What must appear on the release page?', answer: <p>Keep the author and every original author credited, retain each work’s publication URL, state the complete GMPL identifier and version, call out important restrictions and link to the Legal Code. A badge helps readers find the summary but does not replace the notice.</p> },
      ],
    },
    {
      id: 'terms', title: 'Terms and limits', items: [
        { question: 'Does GMPL have legal effect?', answer: <p>GMPL is a public license that expresses the rights a licensor grants and withholds. Enforceability in a dispute depends on applicable law, ownership, formation and evidence; this site makes no jurisdiction-specific guarantee. The Legal Code controls over summaries and translations. Seek counsel for commercial or cross-border use.</p> },
        { question: 'What restrictions apply?', answer: <p>Every GMPL type requires attribution and source URLs. Suffixes set further limits: <code>NC</code> non-commercial use, <code>ND</code> no modifications, <code>NR</code> no file redistribution, <code>NP</code>/<code>PO</code> modpack rules, <code>NH</code> no new download host, <code>NF</code> no paid access to files, <code>NAI</code> no AI processing and <code>NAN</code> no Anthropic own use. CUSTOM grants only options explicitly marked <code>YES</code>.</p> },
        { question: 'Can I modify, translate, sell or bundle a work?', answer: <p>Check the actual permissions rather than guessing from a short name. Modification needs <code>M</code>; redistribution may require <code>R</code>, <code>P</code> or <code>H</code>; commercial use needs <code>C</code>, and paid distribution must satisfy <code>F</code>. <code>ND</code> does not authorize private modifications either.</p> },
        { question: 'Can the work be used with AI?', answer: <p><code>NAI</code> excludes model inference, training and evaluation. Without <code>NAI</code>, AI use may still be subject to attribution, commercial and distribution terms. <code>NAN</code> separately excludes Anthropic’s own use and is not a blanket AI ban.</p> },
      ],
    },
    {
      id: 'risk', title: 'Risk and enforcement', items: [
        { question: 'What can go wrong?', answer: <ul><li>Third-party content is included without a right to re-license it.</li><li>The release page, archive and notice name different versions or identifiers.</li><li>The badge is present but the notice, credits, source URLs or Legal Code are missing.</li><li>Platform rules, a game EULA or mandatory local law conflicts with the planned release.</li></ul> },
        { question: 'What should I do if my work is infringed?', answer: <><ol><li>Preserve originals, creation records, dates, notices, release pages and captures of the infringement.</li><li>Compare the conduct with the Legal Code and document the specific restriction and your chain of title.</li><li>Use the platform’s copyright complaint process or send a clear, measured correction or takedown request.</li><li>For commercial, cross-border or contested matters, consult an IP lawyer about evidence and remedies.</li></ol><p>GlossMod provides the text and tools only; it is not an enforcement agent.</p></> },
        { question: 'Does GMPL replace an official game or third-party license?', answer: <p>No. It applies only to the content you can license. Keep the original licenses for game assets, engines, other mods, fonts, music, code and platform services, and state the scope clearly.</p> },
      ],
    },
    {
      id: 'other', title: 'Other', items: [
        { question: 'Do old releases need to move to a new GMPL version?', answer: <p>No automatic migration is required. Existing releases keep the version, notice and Legal Code adopted when they were published. License version, license type and mod version are separate concepts.</p> },
        { question: 'What if I need a combination that is not listed?', answer: <p>Do not invent a fixed identifier or override a fixed edition with extra switches. Use CUSTOM and set each of the eight permissions explicitly; only options marked <code>YES</code> are granted.</p> },
        { question: 'What if I cannot interpret the terms?', answer: <p>Read the <Link to="../guide/">publishing guide</Link> and the matching Legal Code, then map the real scenario to modification, redistribution, modpacks, hosting, commercial use, paid distribution and AI. Ask an IP lawyer to review important, shared or cross-border projects.</p> },
      ],
    },
  ],
  note: <>This page is general information, not legal advice. Follow the Legal Code and notice for the GMPL version you adopt.</>,
}

export default function FAQ({ lang }: { lang: Locale }) {
  const copy = lang === 'zh' ? zh : en
  return <main className="subpage faq-page">
    <div className="wrap">
      <div className="faq-heading">
        <div className="faq-kicker"><HelpCircle size={17} aria-hidden /> GMPL · FAQ</div>
        <h1 className="page-title">{copy.title}</h1>
        <p className="lead">{copy.intro}</p>
      </div>
      <div className="faq-layout">
        <aside className="faq-aside" aria-label={copy.indexLabel}>
          <div className="faq-index-title">{copy.indexLabel}</div>
          <nav className="faq-index">
            {copy.groups.map(group => <a key={group.id} href={'#faq-' + group.id}>{group.title}<ArrowRight size={15} aria-hidden /></a>)}
          </nav>
          <div className="faq-reminder">
            <ShieldCheck size={19} aria-hidden />
            <strong>{copy.reminderTitle}</strong>
            <p>{copy.reminder}</p>
          </div>
        </aside>
        <div className="faq-content">
          {copy.groups.map(group => <section className="faq-section" id={'faq-' + group.id} key={group.id}>
            <div className="faq-section-heading"><h2>{group.title}</h2><span>{group.items.length}</span></div>
            <div className="faq-list">
              {group.items.map(item => <details className="faq-item" key={item.question}>
                <summary><span>{item.question}</span><ChevronDown size={19} aria-hidden /></summary>
                <div className="faq-answer">{item.answer}</div>
              </details>)}
            </div>
          </section>)}
          <div className="faq-note"><AlertTriangle size={18} aria-hidden /><p>{copy.note}</p></div>
          <div className="faq-actions">
            <Link className="btn primary" to={'/' + lang + '/choose/'}><Scale size={17} aria-hidden />{copy.chooser}</Link>
            <Link className="btn secondary" to={'/' + lang + '/guide/'}><FileText size={17} aria-hidden />{copy.guide}</Link>
          </div>
        </div>
      </div>
    </div>
  </main>
}

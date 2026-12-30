import { strict as assert } from 'node:assert'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { licenses, rights } from '../src/data'
import { languages } from '../src/paths'

const baseURL = process.argv[2] ?? 'http://localhost:4173'
const browser = await chromium.launch({channel: process.env.CHROME_CHANNEL || 'chrome'})
const page = await browser.newPage({baseURL, locale:'zh-CN', permissions:['clipboard-read', 'clipboard-write']})
const errors: string[] = []
page.on('pageerror', error => errors.push(String(error)))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
page.setDefaultTimeout(6500)
await mkdir('output',{recursive:true})
const screenshot = (name:string) => page.screenshot({path:'output/' + name + '.png'})
const goto = async (path:string) => {
  await page.goto(path)
  await page.locator('header').waitFor()
}
try {
  await page.goto('/')
  await page.waitForURL('**/zh/')
  await page.setViewportSize({width:1440,height:940})
  await screenshot('home')
  assert(await page.locator('img').evaluateAll(imgs => imgs.every(i => i instanceof HTMLImageElement && i.complete && i.naturalWidth > 0)))
  for (const l of licenses) {
    const row = page.locator('tr[data-license="' + l.slug + '"]')
    for (const r of rights) {
      const expected = !l.permissions ? 'custom' : l.permissions[r] ? 'yes' : 'no'
      assert.equal(await row.locator('[data-right="' + r + '"]').getAttribute('data-state'),expected)
    }
  }
  await page.getByRole('button',{name:'筛选'}).click()
  await page.getByRole('button',{name:'AI 使用 · 允许',exact:true}).click()
  await page.getByRole('button',{name:'Anthropic 自用 · 未授权',exact:true}).click()
  assert.equal(await page.locator('tbody tr').count(),1)
  await page.keyboard.press('Escape')
  await page.getByRole('link',{name:'BY-NAN',exact:true}).click()
  await page.locator('.document').waitFor()
  await page.locator('.doc-tabs a').nth(1).click()
  await page.getByText('6.3',{exact:false}).first().waitFor()
  await screenshot('legal')
  await page.getByRole('link',{name:'English',exact:true}).click()
  await page.locator('article[lang=en]').waitFor()
  await page.locator('.doc-tabs a').last().click()
  assert.equal(JSON.parse(await page.locator('.json').innerText()).permissions.AN,false)
  await page.getByRole('link',{name:'License chooser'}).click()
  await page.locator('link[type="application/json"]').waitFor({state:'detached'})
  await goto('/zh/choose/')
  const sw = (name:string) => page.getByRole('switch',{name,exact:true})
  assert(await sw('收费分发').isDisabled())
  assert(await sw('重新托管').isDisabled())
  for(const name of ['修改','整合包','重新托管']) await sw(name).click()
  await page.locator('.match h2').filter({hasText:'BY-NC-PO-NAI-NAN'}).waitFor()
  await sw('AI 使用').click()
  await screenshot('chooser')
  assert.match(await page.locator('.match h2').innerText(), /CUSTOM/)
  await page.locator('.match .secondary').click()
  await page.locator('.document').waitFor()
  assert.match(await page.locator('link[type="application/json"]').getAttribute('href') ?? '',/custom/)
  await page.locator('.reader .primary').click()
  assert.equal(await page.locator('#notice-license').inputValue(),'custom')
  assert(await sw('AI 使用').isChecked())
  assert(!await sw('Anthropic 自用').isChecked())
  await page.locator('.notice-actions button').first().click()
  assert(await page.locator('#notice-name[aria-invalid=true]').isVisible())
  const fields = {name:'北境路标',version:'1.2',licensor:'青禾',date:'2026-12-01',material:'lang/zh.json',
    exclusions:'无',author:'青禾',url:'https://example.org/mods/signs',upstream:'无',changes:'无'}
  for (const [name,value] of Object.entries(fields)) await page.locator('#notice-' + name).fill(value)
  await page.getByRole('button',{name:'语言'}).click()
  await page.locator('.languages a[lang=en]').click()
  await page.waitForURL('**/en/notice/**')
  assert.equal(await page.locator('#notice-name').inputValue(),fields.name)
  const preview = await page.locator('.notice-preview pre').textContent()
  assert(preview?.includes('AI=YES') && preview.includes('AN=NO'))
  await page.locator('.notice-actions button').first().click()
  await page.getByText('Copied',{exact:true}).waitFor()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()),preview)
  for (const index of [1,2]) {
    const [download] = await Promise.all([page.waitForEvent('download'),page.locator('.notice-actions button').nth(index).click()])
    const file = await readFile(await download.path(),'utf8')
    if (index === 1) assert.equal(file,preview)
    else {
      const json = JSON.parse(file)
      assert.equal(json.notice,preview)
      assert.deepEqual(json.permissions,{R:false,M:true,P:true,H:true,C:false,F:false,AI:true,AN:false})
    }
  }
  await screenshot('notice')
  await page.setViewportSize({width:390,height:844})
  await goto('/zh/')
  await screenshot('mobile')
  await page.getByRole('button',{name:'切换主题'}).click()
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)))
  await screenshot('night')
  for (const lang of languages) {
    for (const path of ['', 'choose/', 'notice/?license=custom', 'guide/', 'licenses/by-nan/1.0/legalcode/']) {
      await goto('/' + lang + '/' + path)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),lang + ' ' + path)
      assert.equal(await page.locator('html').getAttribute('data-theme'),'dark')
    }
  }
  assert.deepEqual(errors,[])
  console.log('Browser checks passed: table, filters, reader, selector, notice, clipboard, downloads, all locale layouts.')
} finally { await browser.close() }

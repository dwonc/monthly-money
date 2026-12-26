import { expect, test } from '@playwright/test'
import { NODE_IDS } from '../src/guide/netflix'
import { ALWAYS, PICKABLE, SERVICES } from '../src/services'
import { stubOutside } from './support'

const others = [...PICKABLE, ALWAYS].filter((id) => id !== 'netflix')
const screens = [
  '#/pick',
  '#/list',
  '#/demo',
  ...NODE_IDS.map((id) => `#/netflix/${id}`),
  ...others.map((id) => `#/service/${id}`),
  ...others.filter((id) => SERVICES[id].kind === 'link').map((id) => `#/service/${id}/check`),
]
// 갤럭시 기본과 화면 크게 보기, 글씨를 1.5배로 키운 경우
const sizes = [
  { width: 360, zoom: 1 },
  { width: 320, zoom: 1 },
  { width: 412, zoom: 1 },
  { width: 360, zoom: 1.5 },
]

for (const { width, zoom } of sizes) {
  test(`모든 화면이 읽히고 눌린다 (폭 ${width}, 글씨 ${zoom}배)`, async ({ page }) => {
    test.setTimeout(120_000)
    await stubOutside(page)
    await page.setViewportSize({ width, height: 660 })
    // 고른 것이 있어야 목록과 단추가 실제처럼 나온다.
    await page.addInitScript(
      (picked) => localStorage.setItem('monthly-money:v1', JSON.stringify({ picked, done: ['tving'], last: '' })),
      [...PICKABLE],
    )

    for (const hash of screens) {
      await page.goto('about:blank')
      await page.goto(`/${hash}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      if (zoom !== 1) await page.addStyleTag({ content: `html { font-size: ${zoom * 100}% !important }` })

      const problems = await page.evaluate(() => {
        const found: string[] = []
        const name = (el: Element) => `${el.className || el.tagName} "${el.textContent?.trim().slice(0, 20)}"`
        if (document.documentElement.scrollWidth > innerWidth) found.push('옆으로 넘침')
        if (document.querySelector('input, textarea, select, [contenteditable]')) found.push('입력 칸이 있음')

        for (const el of document.querySelectorAll('a, button')) {
          const { width, height } = el.getBoundingClientRect()
          if (width < 48 || height < 48) found.push(`누르기 작음 ${Math.round(width)}x${Math.round(height)} ${name(el)}`)
        }
        for (const el of document.querySelectorAll('body *')) {
          // 넷플릭스 화면 그림과 로고 속 글자는 읽는 글이 아니라 알아보는 그림이다.
          if (el.closest('.picture, .logo')) continue
          const own = [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim())
          if (own && parseFloat(getComputedStyle(el).fontSize) < 17) found.push(`글씨 작음 ${getComputedStyle(el).fontSize} ${name(el)}`)
          if (own && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') found.push(`글자 잘림 ${name(el)}`)
        }
        return found
      })
      expect.soft(problems, hash).toEqual([])
    }
  })
}

test('넷플릭스를 여는 단추는 스크롤하지 않아도 보인다', async ({ page }) => {
  for (const id of ['form', 'code', 'email', 'reset', 'confirm', 'other']) {
    await page.goto(`/#/netflix/${id}`)
    await expect(page.locator('.actions .button--main')).toBeInViewport({ ratio: 1 })
  }
})

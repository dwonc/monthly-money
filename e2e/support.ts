import { expect, type Page } from '@playwright/test'

/** 시험이 진짜 넷플릭스로 나가지 않게, 바깥 주소는 모두 빈 화면으로 바꾼다. */
export async function stubOutside(page: Page) {
  await page.context().route(
    (url) => url.protocol === 'https:',
    (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<title>바깥 화면</title>' }),
  )
}

/** 바깥 화면을 여는 단추를 누르고, 열린 주소를 돌려준다. 안내는 그대로 남아 있다. */
export async function openOutside(page: Page, name: string): Promise<string> {
  const [outside] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name, exact: true }).click(),
  ])
  await outside.waitForLoadState()
  const url = outside.url()
  await outside.close()
  return url
}

export const tap = (page: Page, name: string) => page.getByRole('link', { name, exact: true }).click()
export const seeTitle = (page: Page, name: string) =>
  expect(page.getByRole('heading', { level: 1 })).toHaveText(name)

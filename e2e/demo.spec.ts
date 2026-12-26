import { expect, test, type Page } from '@playwright/test'

const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()

/** 노란 테두리가 그 단추를 정말 감싸는지 */
async function marked(page: Page, name: string) {
  const button = page.getByRole('button', { name, exact: true })
  await expect(button).toBeVisible()
  await expect
    .poll(async () => {
      const [mark, at] = [await page.locator('.demo__mark').boundingBox(), await button.boundingBox()]
      return mark && at ? Math.abs(mark.x - at.x) + Math.abs(mark.y - at.y) + Math.abs(mark.height - at.height) : 999
    })
    .toBeLessThan(6)
}

test('앱 체험판은 노란 테두리만 따라가면 끝까지 간다', async ({ page }) => {
  await page.goto('/#/demo')
  await expect(page.getByText('진짜 넷플릭스가 아니라 연습용이에요', { exact: false })).toBeVisible()
  const field = '이메일 주소 또는 휴대폰 번호'
  for (const name of [field, '비밀번호', '해지 시기 선택', '이번 결제 주기의 마지막 날', '해지 완료하기', '로그인 코드 사용하기', field, '로그인 코드 받기', '숫자 네 자리', '해지 완료']) {
    await marked(page, name)
    await press(page, name)
  }
  await expect(page.getByText('연습이 끝났어요')).toBeVisible()
  await press(page, '이미 해지된 계정이면?')
  await press(page, '멤버십 재시작')
  await expect(page.getByText('✕ 친 단추예요', { exact: false })).toBeVisible()
})

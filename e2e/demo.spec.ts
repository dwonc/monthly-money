import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const mark = '.demo__mark'

/** 저절로 내려가지 않은 화면 그대로 봐도 누를 곳을 알 수 있는지. 테두리가 보이거나, 어디로 밀지 적혀 있어야 한다. */
async function told(page: Page, name: string) {
  await expect(button(page, name)).toBeAttached()
  await expect(page.locator(mark).or(page.getByText('화면을 위로 밀면 아래에 있어요'))).toBeVisible()
  if (await page.locator(mark).count()) await expect(page.locator(mark)).toBeInViewport({ ratio: 0.5 })
}

/** 노란 테두리가 그 단추를 정말 감싸는지 */
async function marked(page: Page, name: string) {
  // 적힌 쪽으로 사람처럼 조금씩 민다. 밀어도 안 나오거나 안내가 깜빡이면 여기서 걸린다.
  for (let push = 0; push < 40 && !(await page.locator(mark).count()); push++) {
    const down = await page.getByText('화면을 위로 밀면 아래에 있어요').count()
    await page.evaluate((by) => window.scrollBy(0, by), down ? 60 : -60)
    await page.waitForTimeout(30)
  }
  await expect(page.locator(mark)).toBeVisible()
  await expect
    .poll(async () => {
      const [drawn, real] = [await page.locator(mark).boundingBox(), await button(page, name).boundingBox()]
      return drawn && real ? Math.abs(drawn.x - real.x) + Math.abs(drawn.y - real.y) + Math.abs(drawn.height - real.height) : 999
    })
    .toBeLessThan(1)
}

const FIELD = '이메일 주소 또는 휴대폰 번호'
const PATH = [
  FIELD,
  '비밀번호',
  '해지 시기 선택',
  '이번 결제 주기의 마지막 날',
  '해지 완료하기',
  '로그인 코드 사용하기',
  FIELD,
  '로그인 코드 받기',
  '숫자 네 자리',
  '해지 완료',
]

for (const { width, height, zoom } of [
  { width: 360, height: 660, zoom: 1 },
  { width: 360, height: 500, zoom: 1 },
  { width: 320, height: 660, zoom: 1 },
  { width: 360, height: 660, zoom: 1.5 },
]) {
  test(`앱 체험판은 노란 테두리만 따라가면 끝까지 간다 (${width}x${height}, 글씨 ${zoom}배)`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#/demo')
    await page.addStyleTag({ content: `html { font-size: ${zoom * 100}% !important }` })
    await expect(page.getByText('진짜 넷플릭스가 아닌 연습용')).toBeVisible()
    for (const name of PATH) {
      await told(page, name)
      await marked(page, name)
      // 보이는 테두리 한가운데를 손가락으로 누른다. 다른 것에 덮여 있으면 넘어가지 못한다.
      const at = (await page.locator(mark).boundingBox())!
      await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2)
    }
    await expect(page.getByText('연습이 끝났어요')).toBeVisible()
  })
}

test('실제 휴대폰 영상이 연습 화면보다 위에 있고 재생된다', async ({ page }) => {
  await page.goto('/#/demo')
  const video = page.locator('video')
  await expect(video).toBeInViewport()
  const [film, trial] = [(await video.boundingBox())!, (await page.locator('.demo').boundingBox())!]
  expect(film.y + film.height).toBeLessThan(trial.y)
  await video.evaluate((el: HTMLVideoElement) => el.play())
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0.3)
})

test('체험판에서 ✕ 친 단추를 누르면 까닭을 알려 주고 넘어가지 않는다', async ({ page }) => {
  await page.goto('/#/demo')
  for (const name of PATH.slice(0, 3)) await button(page, name).click()
  const gap = await button(page, '즉시(근거 필요)').evaluate((el) => {
    const text = document.createRange()
    text.selectNodeContents(el)
    const cross = document.querySelector('.demo__avoid')!
    const { width, marginRight } = getComputedStyle(cross, '::before')
    return cross.getBoundingClientRect().right - parseFloat(marginRight) - parseFloat(width) - text.getBoundingClientRect().right
  })
  expect(gap, '✕ 가 단추 이름을 가리지 않는다').toBeGreaterThan(0)
  await button(page, '즉시(근거 필요)').click()
  await expect(page.getByText('✕ 친 단추예요', { exact: false })).toBeVisible()
  await expect(button(page, '이번 결제 주기의 마지막 날')).toBeVisible()
})

test('체험판을 열어 봐도 어머니가 하던 데는 그대로다', async ({ page }) => {
  await page.goto('/#/netflix/codeCheck')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.goto('/#/demo')
  await expect(page.getByText('진짜 넷플릭스가 아닌 연습용')).toBeVisible()
  await page.goto('about:blank')
  await page.goto('/')
  await expect(page).toHaveURL(/#\/netflix\/codeCheck$/)
})

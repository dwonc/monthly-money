import { expect, test } from '@playwright/test'
import { openOutside, seeTitle, stubOutside, tap } from './support'

test.beforeEach(({ page }) => stubOutside(page))

test('비밀번호를 몰라도 넷플릭스를 찾아서 끝까지 간다', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('하나만 눌러도 돼요')).toBeVisible()
  await page.getByRole('button', { name: '넷플릭스' }).click()
  await page.getByRole('button', { name: '티빙' }).click()
  await tap(page, '2개 골랐어요. 다음')
  await page.getByRole('link', { name: /넷플릭스/ }).click()

  await tap(page, '아니요, 몰라요')
  expect(await openOutside(page, '넷플릭스 열기')).toBe('https://www.netflix.com/account')
  await seeTitle(page, '넷플릭스에 들어가졌나요?')
  await tap(page, '네, 들어갔어요')

  expect(await openOutside(page, '넷플릭스 해지 화면 열기')).toBe('https://www.netflix.com/cancelplan')
  await tap(page, '해지 단추를 누르고 끝냈어요')
  await seeTitle(page, '넷플릭스를 끊었어요')

  await tap(page, '내 목록으로')
  await expect(page.getByText('2개 중 1개 끝냈어요.')).toBeVisible()
  await expect(page.getByRole('link', { name: /넷플릭스/ })).toContainText('끝냈어요')
})

test('비밀번호를 알면 해지 화면 한 장으로 끝난다', async ({ page }) => {
  await page.goto('/#/netflix/start')
  await tap(page, '네, 기억나요')
  expect(await openOutside(page, '넷플릭스 해지 화면 열기')).toBe('https://www.netflix.com/cancelplan')
  await tap(page, '해지 단추를 누르고 끝냈어요')
  await seeTitle(page, '넷플릭스를 끊었어요')
})

test('문자도 이메일도 안 되면 공식 전화로 이어진다', async ({ page }) => {
  await page.goto('/#/netflix/code')
  await openOutside(page, '넷플릭스 열기')
  await tap(page, '문자가 안 왔어요')
  await seeTitle(page, '이메일 주소를 아세요?')
  await tap(page, '아니요, 몰라요')
  await expect(page.getByRole('link', { name: /전화 걸기/ })).toHaveAttribute('href', 'tel:003083210161')
})

test('이 계정에 없으면 나와서 다른 계정으로 들어가 끝낸다', async ({ page }) => {
  await page.goto('/#/netflix/confirm')
  await openOutside(page, '넷플릭스 해지 화면 열기')
  await tap(page, '이미 해지됐다고 나와요')
  await expect(page.getByText("'멤버십 재시작'은 누르지 마세요")).toBeVisible()
  await expect(page.getByRole('img', { name: /멤버십이 이미 해지되었습니다/ })).toHaveJSProperty('complete', true)

  await tap(page, '다른 번호나 이메일이 있어요')
  expect(await openOutside(page, '넷플릭스에서 나오기')).toBe('https://www.netflix.com/logout')
  await tap(page, '네, 들어갔어요')
  await openOutside(page, '넷플릭스 해지 화면 열기')
  await tap(page, '해지 단추를 누르고 끝냈어요')
  await seeTitle(page, '넷플릭스를 끊었어요')
})

test('다른 계정도 모르면 전화로 찾아 달라고 한다', async ({ page }) => {
  await page.goto('/#/netflix/formCheck')
  await tap(page, '이미 해지됐다고 나와요')
  await tap(page, '없어요, 모르겠어요')
  await expect(page.getByText('제 계정엔 없대요')).toBeVisible()
  await expect(page.getByRole('link', { name: /전화 걸기/ })).toHaveAttribute('href', 'tel:003083210161')
})

test('그림 밑에 설명이 더 있으면 알려 주고, 끝까지 내리면 사라진다', async ({ page }) => {
  await page.goto('/#/netflix/form')
  await expect(page.locator('.more')).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.locator('.more')).toHaveCount(0)
  await expect(page.getByText('다 하면 이리로 돌아오세요')).toBeInViewport()
})

test('창을 닫았다가 링크를 다시 열면 하던 데부터 이어진다', async ({ page, context }) => {
  await page.goto('/#/netflix/code')
  await openOutside(page, '넷플릭스 열기')
  await seeTitle(page, '넷플릭스에 들어가졌나요?')
  await page.close()

  const again = await context.newPage()
  await again.goto('/')
  await seeTitle(again, '넷플릭스에 들어가졌나요?')
})

test('넷플릭스가 같은 창에서 열려도 뒤로 가면 질문이 기다린다', async ({ page }) => {
  await page.goto('/#/netflix/confirm')
  // 새 창을 못 여는 앱 안의 창을 흉내 낸다.
  await page.getByRole('link', { name: '넷플릭스 해지 화면 열기' }).evaluate((link) => link.removeAttribute('target'))
  await tap(page, '넷플릭스 해지 화면 열기')
  await expect(page).toHaveTitle('바깥 화면')
  await page.goBack()
  await seeTitle(page, '넷플릭스에 뭐라고 나왔나요?')
})

test('내 목록에 다녀와도 넷플릭스는 하던 데부터 이어진다', async ({ page }) => {
  await page.goto('/#/pick')
  await page.getByRole('button', { name: '넷플릭스' }).click()
  await tap(page, '1개 골랐어요. 다음')
  await page.getByRole('link', { name: /넷플릭스/ }).click()
  await tap(page, '아니요, 몰라요')
  await openOutside(page, '넷플릭스 열기')
  await tap(page, '내 목록')

  await expect(page.getByRole('link', { name: /넷플릭스/ })).toContainText('이어서 하기')
  await page.getByRole('link', { name: /넷플릭스/ }).click()
  await seeTitle(page, '넷플릭스에 들어가졌나요?')
})

test('길을 잃어 창이 두 개가 돼도, 새 창에서 끝낸 것을 옛 창이 지우지 않는다', async ({ page, context }) => {
  await page.goto('/#/pick')
  await page.getByRole('button', { name: '넷플릭스' }).click()
  await page.goto('/#/netflix/confirm')
  await openOutside(page, '넷플릭스 해지 화면 열기')

  const again = await context.newPage()
  await again.goto('/')
  await tap(again, '해지 단추를 누르고 끝냈어요')
  await seeTitle(again, '넷플릭스를 끊었어요')

  await tap(page, '내 목록')
  await expect(page.getByText('1개 중 1개 끝냈어요.')).toBeVisible()
  await page.getByRole('link', { name: /넷플릭스/ }).click()
  await seeTitle(page, '넷플릭스를 끊었어요')
})

test('끝을 잘못 눌렀으면 처음부터 다시 할 수 있다', async ({ page }) => {
  await page.goto('/#/pick')
  await page.getByRole('button', { name: '넷플릭스' }).click()
  await page.goto('/#/netflix/done')
  await page.getByRole('button', { name: '아직 못 끊었어요' }).click()
  await seeTitle(page, '넷플릭스 비밀번호가 기억나세요?')
  await tap(page, '내 목록')
  await expect(page.getByText('1개 중 0개 끝냈어요.')).toBeVisible()
})

test('고를 답이 화면 밖에 더 있으면 알려 준다', async ({ page }) => {
  await page.goto('/#/netflix/already')
  await expect(page.locator('.more')).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.locator('.more')).toHaveCount(0)
  await expect(page.getByRole('link', { name: '없어요, 모르겠어요' })).toBeInViewport({ ratio: 1 })
})

test('아직 못 하고 돌아왔으면 하던 화면으로 되돌아간다', async ({ page }) => {
  await page.goto('/#/netflix/confirm')
  await openOutside(page, '넷플릭스 해지 화면 열기')
  await tap(page, '아직 못 했어요')
  await seeTitle(page, "'해지 완료' 단추를 누르세요")
})

test('다른 서비스에서 끊는 곳을 못 찾으면 카드 회사에 물어보게 한다', async ({ page }) => {
  await page.goto('/#/service/tving')
  await openOutside(page, '티빙 열기')
  await tap(page, '못 찾겠어요')
  await seeTitle(page, '카드 회사에 물어보세요')
})

test('휴대폰의 뒤로 가기로 앞 화면에 간다', async ({ page }) => {
  await page.goto('/#/netflix/start')
  await tap(page, '아니요, 몰라요')
  await seeTitle(page, '휴대폰 번호로 들어가요')
  await page.goBack()
  await seeTitle(page, '넷플릭스 비밀번호가 기억나세요?')
})

test('다른 서비스는 바로가기를 다녀오면 어떻게 됐는지 묻는다', async ({ page }) => {
  await page.goto('/#/service/disney')
  expect(await openOutside(page, '디즈니+ 계정 열기')).toBe('https://www.disneyplus.com/account')
  await seeTitle(page, '디즈니+, 어떻게 됐나요?')
  await page.getByRole('button', { name: '끊었어요', exact: true }).click()
  await seeTitle(page, '하나씩 눌러서 확인해요')
})

test('모두 지우면 처음으로 돌아가고 남는 것이 없다', async ({ page }) => {
  await page.goto('/#/pick')
  await page.getByRole('button', { name: '웨이브' }).click()
  await tap(page, '1개 골랐어요. 다음')
  await page.getByRole('button', { name: '모두 지우고 처음부터' }).click()
  await expect(page.getByRole('button', { name: '웨이브' })).toHaveAttribute('aria-pressed', 'false')
  await page.goto('about:blank')
  await page.goto('/')
  await expect(page.getByText('하나만 눌러도 돼요')).toBeVisible()
})

test.describe('카톡 안의 창에서 열렸을 때', () => {
  test.use({ userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 Mobile Safari/537.36 KAKAOTALK 26.6.5' })

  test('저절로 인터넷 창으로 보내고, 안 되면 여기서 이어 할 수 있다', async ({ page }) => {
    // 시험하는 컴퓨터의 카카오톡이 열리지 않게 막고, 어디로 가려 했는지만 적어 둔다.
    const asked: string[] = []
    await page.exposeFunction('onKakao', (url: string) => asked.push(url))
    await page.addInitScript(() => {
      const { navigation, onKakao } = window as unknown as { navigation: EventTarget; onKakao: (url: string) => void }
      navigation.addEventListener('navigate', (event) => {
        const { url } = (event as Event & { destination: { url: string } }).destination
        if (!url.startsWith('kakaotalk:')) return
        event.preventDefault()
        onKakao(url)
      })
    })

    await page.goto('/')
    await expect(page.getByRole('link', { name: '인터넷 창으로 열기' })).toBeVisible()
    await expect.poll(() => asked).toHaveLength(1)
    expect(asked[0]).toMatch(/^kakaotalk:\/\/web\/openExternal\?url=http.*%2F$/)
    await page.getByRole('button', { name: '그냥 여기서 할래요' }).click()
    await seeTitle(page, '휴대폰이나 TV에서 본 적 있는 걸 모두 누르세요')
  })
})

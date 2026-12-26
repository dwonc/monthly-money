import { expect, it } from 'vitest'
import { ALWAYS, PICKABLE, SERVICES } from './services'

it('고를 수 있는 것과 늘 보여 주는 것 말고는 없다', () => {
  expect(Object.keys(SERVICES).sort()).toEqual([...PICKABLE, ALWAYS].sort())
})

it('쿠팡은 마지막 단추까지 적고, 돈이 계속 나가는 단추를 막는다', () => {
  const { coupang } = SERVICES
  if (coupang.kind !== 'link') throw new Error('쿠팡은 바로가기여야 한다')
  expect(coupang.path.at(-1)).toBe('해지 신청 완료하기')
  expect(coupang.avoid).toContain('멤버십 혜택 유지하기')
})

it('바로가기는 모두 https 이고, 메뉴 이름의 근거가 적혀 있다', () => {
  for (const [id, service] of Object.entries(SERVICES)) {
    if (service.kind !== 'link') continue
    expect(new URL(service.open.url).protocol, id).toBe('https:')
    expect(service.path.length, id).toBeGreaterThan(0)
    expect(service.source, id).not.toBe('')
  }
})

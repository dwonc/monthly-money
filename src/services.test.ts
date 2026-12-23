import { expect, it } from 'vitest'
import { ALWAYS, PICKABLE, SERVICES } from './services'

it('고를 수 있는 것과 늘 보여 주는 것 말고는 없다', () => {
  expect(Object.keys(SERVICES).sort()).toEqual([...PICKABLE, ALWAYS].sort())
})

it('바로가기는 모두 https 이고, 메뉴 이름의 근거가 적혀 있다', () => {
  for (const [id, service] of Object.entries(SERVICES)) {
    if (service.kind !== 'link') continue
    expect(new URL(service.open.url).protocol, id).toBe('https:')
    expect(service.path.length, id).toBeGreaterThan(0)
    expect(service.source, id).not.toBe('')
  }
})

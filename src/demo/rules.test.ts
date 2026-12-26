import { expect, it } from 'vitest'
import { PAGES, type Page, type PageId, type Part } from './pages'
import { next, type Item, type Step } from './rules'

const seen = (id: PageId, filled = false): Item[] =>
  PAGES[id].parts.map((part) =>
    part.kind === 'input' ? { text: part.text, input: part.password ? 'password' : 'text', filled } : { text: part.text },
  )

it('✕ 를 치는 단추와 까닭을 적어 둔 단추가 같고, 누를 길이 없다', () => {
  for (const id of Object.keys(PAGES) as PageId[]) {
    const stopped = PAGES[id].parts.filter((part) => 'stop' in part && part.stop)
    expect(stopped.some((part) => 'to' in part), id).toBe(false)
    for (const filled of [false, true]) {
      const avoid = next(seen(id, filled))?.avoid
      expect(stopped.map((part) => part.text), id).toEqual(avoid ? [avoid.text] : [])
    }
  }
})

it('노란 곳만 따라 누르면 끝까지 간다', () => {
  let page: PageId = 'form'
  const visited: string[] = []
  while (page !== 'done') {
    visited.push(page)
    expect(visited.length).toBeLessThan(12)
    const { parts, after }: Page = PAGES[page]
    const step: Step | null = next(seen(page, true))
    const pressed: Part | undefined = parts.find((part) => part.text === step?.target?.text)
    page = pressed && 'to' in pressed && pressed.to ? pressed.to : after!
  }
  expect(visited).toEqual(['form', 'when', 'formReady', 'bounced', 'request', 'code', 'confirm'])
})

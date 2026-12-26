import { expect, it } from 'vitest'
import { PAGES, type Page, type PageId, type Part } from './pages'
import { next, type Item, type Step } from './rules'

const seen = (id: PageId, filled = false): Item[] =>
  PAGES[id].parts.map((part) =>
    part.kind === 'input' ? { text: part.text, input: part.password ? 'password' : 'text', filled } : { text: part.text },
  )

it('노란 곳만 따라 누르면 끝까지 가고, 막은 단추는 길이 없다', () => {
  let page: PageId = 'form'
  const visited: string[] = []
  while (page !== 'done') {
    visited.push(page)
    expect(visited.length).toBeLessThan(12)
    const { parts, after }: Page = PAGES[page]
    const step: Step | null = next(seen(page, true))
    const blocked = parts.find((part) => part.text === step?.avoid?.text)
    if (blocked) expect('to' in blocked && blocked.to).toBeFalsy()
    const pressed: Part | undefined = parts.find((part) => part.text === step?.target?.text)
    page = pressed && 'to' in pressed && pressed.to ? pressed.to : after!
  }
  expect(visited).toEqual(['form', 'when', 'formReady', 'bounced', 'request', 'code', 'confirm'])
})

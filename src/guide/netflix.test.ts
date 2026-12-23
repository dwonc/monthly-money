import { describe, expect, it } from 'vitest'
import { NETFLIX, NODE_IDS, type NodeId } from './netflix'
import { PICTURES, type Part } from './pictures'

const nextOf = (id: NodeId): NodeId[] => {
  const node = NETFLIX[id]
  switch (node.kind) {
    case 'ask':
      return [...node.choices.map((choice) => choice.to), ...(node.again ? [node.again] : [])]
    case 'do':
      return [node.after, ...(node.alt ? [node.alt.to] : [])]
    case 'call':
      return node.choices.map((choice) => choice.to)
    case 'done':
      return []
  }
}

const reachable = (from: NodeId): Set<NodeId> => {
  const seen = new Set<NodeId>([from])
  const queue = [from]
  for (let id = queue.pop(); id; id = queue.pop()) {
    for (const next of nextOf(id)) {
      if (!seen.has(next)) {
        seen.add(next)
        queue.push(next)
      }
    }
  }
  return seen
}

const unfinished = NODE_IDS.filter((id) => id !== 'done')

describe('넷플릭스 안내 지도', () => {
  it.each(unfinished)('%s 에서 끝까지 갈 수 있다', (id) => {
    expect(reachable(id)).toContain('done')
  })

  it.each(unfinished)('%s 에서 막혀도 전화로 물어보는 길이 있다', (id) => {
    expect(reachable(id)).toContain('call')
  })

  it('아무도 못 가는 화면이 없다', () => {
    expect([...reachable('start')].sort()).toEqual([...NODE_IDS].sort())
  })

  it('넷플릭스에 다녀온 뒤에는 늘 어떻게 됐는지 묻고, 그림을 다시 볼 수 있다', () => {
    for (const id of NODE_IDS) {
      const node = NETFLIX[id]
      if (node.kind !== 'do') continue
      const after = NETFLIX[node.after]
      expect(after.kind, id).toBe('ask')
      expect(after.kind === 'ask' && after.again, id).toBe(id)
    }
  })

  it('바깥으로 나가는 주소는 넷플릭스 공식 주소뿐이다', () => {
    for (const id of NODE_IDS) {
      const node = NETFLIX[id]
      if (node.kind === 'do') expect(new URL(node.open.url).origin).toBe('https://www.netflix.com')
    }
  })

  it('그림 속 번호와 설명 줄의 개수가 맞는다', () => {
    for (const id of NODE_IDS) {
      const node = NETFLIX[id]
      if (node.kind !== 'do') continue
      for (const { picture, lines } of node.scenes) {
        const parts: Part[] = PICTURES[picture].parts
        const marks = parts.flatMap((part) => part.mark ?? [])
        expect(marks, `${id} / ${picture}`).toEqual(lines.map((_, index) => index + 1))
      }
    }
  })

  it("설명에서 '따옴표'로 부른 단추는 그림에도 같은 글자로 있다", () => {
    for (const id of NODE_IDS) {
      const node = NETFLIX[id]
      if (node.kind !== 'do') continue
      for (const { picture, lines } of node.scenes) {
        const labels = PICTURES[picture].parts.map((part) => part.text)
        for (const [, name] of lines.join('\n').matchAll(/'([^']+)'/g)) expect(labels, id).toContain(name)
      }
    }
  })
})

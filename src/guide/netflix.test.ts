import { describe, expect, it } from 'vitest'
import { NETFLIX, NODE_IDS, type NodeId } from './netflix'
import { PICTURES, type Part } from './pictures'

const nextOf = (id: NodeId): NodeId[] => {
  const node = NETFLIX[id]
  switch (node.kind) {
    case 'ask':
      return [...node.choices.map((choice) => choice.to), ...(node.again ? [node.again] : [])]
    case 'do':
      return [node.after]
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

  it('넷플릭스에 다녀온 뒤 맞는 답이 없으면, 한 번만 눌러 전화 화면으로 간다', () => {
    for (const id of NODE_IDS) {
      const node = NETFLIX[id]
      if (node.kind !== 'do') continue
      expect(nextOf(node.after).some((next) => NETFLIX[next].kind === 'call'), node.after).toBe(true)
    }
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

  it.each(['formCheck', 'confirmCheck'] as const)('%s 에서 이미 해지됐다고 하면, 끝내지 않고 재시작을 막으며 다른 계정을 찾게 한다', (id) => {
    const node = NETFLIX[id]
    expect(node.kind === 'ask' && node.choices).toContainEqual({ label: '이미 해지됐다고 나와요', to: 'already' })
    // 멤버십이 없는 계정에도 넷플릭스는 '이미 해지되었습니다'라고 말한다. 끝난 것과 헷갈리면 안 된다.
    const toDone = node.kind === 'ask' ? node.choices.filter((choice) => choice.to === 'done') : []
    expect(toDone.map((choice) => choice.label)).toEqual(['해지 단추를 누르고 끝냈어요'])
    for (const next of ['already', 'notHere', 'other'] as const) {
      const screen = NETFLIX[next]
      expect('avoid' in screen && screen.avoid, next).toContain('멤버십 재시작')
    }
  })

  it('가입하라고 나오면 가입을 막고, 이미 끊은 뒤라면 끝낸다', () => {
    const asked = NETFLIX.codeCheck
    expect(asked.kind === 'ask' && asked.choices).toContainEqual({ label: '가입하라고 나와요', to: 'notHere' })
    expect(nextOf('already')).toContain('done')
  })

  it('해지 화면을 여는 곳마다 일시정지를 누르지 말라고 한다', () => {
    for (const id of NODE_IDS) {
      const node = NETFLIX[id]
      if (node.kind === 'do' && node.open.url.endsWith('/cancelplan')) expect(node.avoid, id).toContain('일시정지')
    }
  })

  it('계정이나 해지 화면으로 보내기 전에, 가입 단추를 누르지 말라고 먼저 알린다', () => {
    for (const id of NODE_IDS) {
      const node = NETFLIX[id]
      if (node.kind === 'do' && id !== 'reset') expect(node.avoid, id).toContain('멤버십 재시작')
    }
  })

  it('들어가는 길마다, 비밀번호를 넣으라고 나오면 새로 만들게 한다', () => {
    for (const id of ['codeCheck', 'emailCheck', 'otherCheck'] as const) expect(nextOf(id), id).toContain('reset')
  })

  it('다른 계정으로 들어가기 전에 먼저 나온다', () => {
    const node = NETFLIX.other
    expect(node.kind === 'do' && node.open.url).toBe('https://www.netflix.com/logout')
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
        if (!picture) continue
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
        if (!picture) continue
        const labels = PICTURES[picture].parts.map((part) => part.text)
        for (const [, name] of lines.join('\n').matchAll(/'([^']+)'/g)) expect(labels, id).toContain(name)
      }
    }
  })
})

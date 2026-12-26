import { describe, expect, it } from 'vitest'
import { EMPTY, entryHash, markDone, parseProgress, togglePick, visit } from './progress'
import { parseRoute, to } from './route'

describe('진행 상황', () => {
  it.each([null, '', '{', 'null', '3', '"글"', '{"picked":"netflix"}'])('%j 이 저장돼 있어도 처음부터 시작한다', (raw) => {
    expect(parseProgress(raw)).toEqual(EMPTY)
  })

  it('모르는 서비스는 버리고 아는 것만 살린다', () => {
    const raw = JSON.stringify({ picked: ['netflix', 'toString', 'old'], done: [1, 'tving'], last: '#/list' })
    expect(parseProgress(raw)).toEqual({ ...EMPTY, picked: ['netflix'], done: ['tving'], last: '#/list' })
  })

  it('누른 순서와 상관없이 화면 순서로 두고, 다시 누르면 뺀다', () => {
    const two = togglePick(togglePick(EMPTY, 'disney'), 'netflix')
    expect(two.picked).toEqual(['netflix', 'disney'])
    expect(togglePick(two, 'netflix').picked).toEqual(['disney'])
  })

  it('링크를 다시 열면 하던 화면으로 간다', () => {
    expect(entryHash(EMPTY)).toBe(to.pick())
    expect(entryHash(visit(EMPTY, to.guide('codeCheck')))).toBe('#/netflix/codeCheck')
    expect(entryHash({ ...EMPTY, last: '#/없어진-화면' })).toBe(to.pick())
  })

  it('다른 화면에 다녀와도 넷플릭스를 어디까지 했는지는 남는다', () => {
    const left = visit(visit(EMPTY, to.guide('codeCheck')), to.list())
    expect(left).toMatchObject({ last: '#/list', netflix: 'codeCheck' })
    expect(parseProgress(JSON.stringify(left))).toEqual(left)
    expect(parseProgress('{"netflix":"없어진 화면"}').netflix).toBe('start')
  })

  it('앱 체험판을 열어 봐도 하던 데는 그대로다', () => {
    const left = visit(EMPTY, to.guide('codeCheck'))
    expect(visit(left, '#/demo')).toBe(left)
  })

  it('넷플릭스 안내가 끝나면 목록에도 끝난 것으로 남는다', () => {
    const finished = visit(EMPTY, to.guide('done'))
    expect(finished.done).toEqual(['netflix'])
    expect(markDone(finished, 'netflix')).toBe(finished)
  })
})

describe('주소', () => {
  it('만든 주소를 다시 읽으면 같은 화면이다', () => {
    expect(parseRoute(to.pick())).toEqual({ name: 'pick' })
    expect(parseRoute(to.list())).toEqual({ name: 'list' })
    expect(parseRoute(to.guide('form'))).toEqual({ name: 'guide', node: 'form' })
    expect(parseRoute(to.service('tving'))).toEqual({ name: 'service', id: 'tving', check: false })
    expect(parseRoute(to.serviceCheck('tving'))).toEqual({ name: 'service', id: 'tving', check: true })
  })

  it('넷플릭스는 단계 안내로 보낸다', () => {
    expect(to.service('netflix')).toBe(to.guide('start'))
  })

  it.each(['', '#', '#/', '#/netflix/hack', '#/service/none'])('%j 은 새로 연 것으로 본다', (hash) => {
    expect(parseRoute(hash)).toEqual({ name: 'entry' })
  })
})

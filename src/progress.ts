/** 진행 상황. 이 휴대폰 안(localStorage)에만 둔다. */
import { isNodeId, type NodeId } from './guide/netflix'
import { parseRoute, to } from './route'
import { isServiceId, PICKABLE, type ServiceId } from './services'

export type Progress = {
  picked: ServiceId[]
  done: ServiceId[]
  /** 마지막으로 본 화면의 주소. 링크를 다시 열면 여기부터 잇는다 */
  last: string
  /** 넷플릭스 안내에서 마지막으로 본 화면. 목록에 다녀와도 여기부터 잇는다 */
  netflix: NodeId
}

const KEY = 'monthly-money:v1'
export const EMPTY: Progress = { picked: [], done: [], last: '', netflix: 'start' }

/** 저장된 글이 깨졌거나 옛 모양이어도 알아볼 수 있는 것만 살린다. */
export function parseProgress(raw: string | null): Progress {
  let data: Partial<Record<keyof Progress, unknown>>
  try {
    data = JSON.parse(raw ?? '') ?? {}
  } catch {
    return EMPTY
  }
  const ids = (value: unknown) => (Array.isArray(value) ? value.filter(isServiceId) : [])
  return {
    picked: ids(data.picked),
    done: ids(data.done),
    last: typeof data.last === 'string' ? data.last : '',
    netflix: isNodeId(data.netflix) ? data.netflix : 'start',
  }
}

// 저장이 막힌 브라우저에서도 안내는 되어야 한다. 이어 하기만 안 될 뿐이다.
export function loadProgress(fallback = EMPTY): Progress {
  try {
    return parseProgress(localStorage.getItem(KEY))
  } catch {
    return fallback
  }
}
export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress))
  } catch {
    /* 위 설명과 같다 */
  }
}

/** 누른 순서와 상관없이 고르는 화면의 순서로 둔다. */
export function togglePick(progress: Progress, id: ServiceId): Progress {
  const next = new Set(progress.picked)
  if (!next.delete(id)) next.add(id)
  return { ...progress, picked: PICKABLE.filter((item) => next.has(item)) }
}

export function markDone(progress: Progress, id: ServiceId): Progress {
  return progress.done.includes(id) ? progress : { ...progress, done: [...progress.done, id] }
}

export const unmarkDone = (progress: Progress, id: ServiceId): Progress => ({
  ...progress,
  done: progress.done.filter((item) => item !== id),
})

/** 화면을 옮길 때마다 기억한다. 넷플릭스 안내가 끝나면 목록에도 끝난 것으로 남긴다. */
export function visit(progress: Progress, hash: string): Progress {
  const route = parseRoute(hash)
  // 체험판을 열어 봐도 하던 데는 그대로 둔다.
  if (route.name === 'entry' || route.name === 'demo') return progress
  if (route.name !== 'guide') return { ...progress, last: hash }
  const next = route.node === 'done' ? markDone(progress, 'netflix') : progress
  return { ...next, last: hash, netflix: route.node }
}

/** 링크를 다시 열었을 때 갈 곳 */
export const entryHash = ({ last }: Progress): string =>
  parseRoute(last).name === 'entry' ? to.pick() : last

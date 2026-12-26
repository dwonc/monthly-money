/** 주소의 # 뒤가 곧 화면이다. 휴대폰의 뒤로 가기로 앞 화면에 가게 하려고 주소를 쓴다. */
import { isNodeId, type NodeId } from './guide/netflix'
import { isServiceId, type ServiceId } from './services'

export type Route =
  | { name: 'entry' }
  | { name: 'pick' }
  | { name: 'list' }
  /** check 는 바로가기를 다녀온 뒤 어떻게 됐는지 묻는 화면 */
  | { name: 'service'; id: ServiceId; check: boolean }
  | { name: 'guide'; node: NodeId }
  /** 화면 위 안내 체험판. 어머니가 쓰는 길에서는 잇지 않는다 */
  | { name: 'demo' }

export const to = {
  pick: () => '#/pick',
  list: () => '#/list',
  service: (id: ServiceId) => (id === 'netflix' ? to.guide('start') : `#/service/${id}`),
  serviceCheck: (id: ServiceId) => `#/service/${id}/check`,
  guide: (node: NodeId) => `#/netflix/${node}`,
}

export function parseRoute(hash: string): Route {
  const [name, param, rest] = hash.replace(/^#\/?/, '').split('/')
  if (name === 'pick') return { name }
  if (name === 'list') return { name }
  if (name === 'demo') return { name }
  if (name === 'service' && isServiceId(param)) return { name, id: param, check: rest === 'check' }
  if (name === 'netflix' && isNodeId(param)) return { name: 'guide', node: param }
  return { name: 'entry' }
}

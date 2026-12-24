import type { NodeId } from '../guide/netflix'
import type { Progress } from '../progress'
import { to } from '../route'
import { ALWAYS, SERVICES, type ServiceId } from '../services'
import { toSpeech } from '../speech'
import { Logo } from '../ui/Logo'
import { Screen } from '../ui/Screen'

/** at 은 넷플릭스 안내를 어디까지 했는지. 다른 서비스는 한 화면이라 이을 것이 없다. */
function Row({ id, done, at = 'start' }: { id: ServiceId; done: boolean; at?: NodeId }) {
  const service = SERVICES[id]
  const todo = at === 'start' ? '확인하기' : '이어서 하기'
  return (
    <li>
      <a className={done ? 'row row--done' : 'row'} href={at === 'start' ? to.service(id) : to.guide(at)}>
        <Logo id={id} />
        <span className="row__name">{service.name}</span>
        <span className="row__state">{done ? '끝냈어요' : todo}</span>
      </a>
    </li>
  )
}

export function List({ progress, onReset }: { progress: Progress; onReset: () => void }) {
  const { picked, done } = progress
  const left = picked.filter((id) => !done.includes(id))
  const title = picked.length > 0 && left.length === 0 ? '고른 건 다 확인했어요' : '하나씩 눌러서 확인해요'
  const count = picked.length > 0 ? `${picked.length}개 중 ${picked.length - left.length}개 끝냈어요.` : undefined

  return (
    <Screen
      title={title}
      home={false}
      speech={toSpeech([title, count, ...left.map((id) => SERVICES[id].name)])}
      footer={
        <a className="button" href={to.pick()}>
          더 고르기
        </a>
      }
    >
      {count && <p className="lead">{count}</p>}
      <ul className="rows">
        {picked.map((id) => (
          <Row key={id} id={id} done={done.includes(id)} at={id !== 'netflix' ? undefined : done.includes(id) ? 'done' : progress.netflix} />
        ))}
      </ul>
      <h2>이것도 보면 좋아요</h2>
      <ul className="rows">
        <Row id={ALWAYS} done={done.includes(ALWAYS)} />
      </ul>
      <button type="button" className="quiet" onClick={onReset}>
        모두 지우고 처음부터
      </button>
    </Screen>
  )
}

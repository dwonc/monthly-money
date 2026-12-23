import type { Progress } from '../progress'
import { to } from '../route'
import { PICKABLE, SERVICES, type ServiceId } from '../services'
import { toSpeech } from '../speech'
import { Logo } from '../ui/Logo'
import { Screen } from '../ui/Screen'

const TITLE = '휴대폰이나 TV에서 본 적 있는 걸 모두 누르세요'

export function Pick({ progress, onToggle }: { progress: Progress; onToggle: (id: ServiceId) => void }) {
  const count = progress.picked.length
  return (
    <Screen
      title={TITLE}
      home={count > 0}
      speech={toSpeech([TITLE, ...PICKABLE.map((id) => SERVICES[id].name), '다 골랐으면 맨 아래 다음을 누르세요'])}
      footer={
        count > 0 ? (
          <a className="button button--main" href={to.list()}>
            {count}개 골랐어요. 다음
          </a>
        ) : (
          <p className="actions__hint">하나만 눌러도 돼요</p>
        )
      }
    >
      <ul className="tiles">
        {PICKABLE.map((id) => (
          <li key={id}>
            <button
              type="button"
              className="tile"
              aria-pressed={progress.picked.includes(id)}
              onClick={() => onToggle(id)}
            >
              <Logo id={id} />
              <span className="tile__name">{SERVICES[id].name}</span>
              <span className="tile__cue">{SERVICES[id].cue}</span>
            </button>
          </li>
        ))}
      </ul>
    </Screen>
  )
}

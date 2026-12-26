import { to } from '../route'
import { SERVICES, type ServiceId } from '../services'
import { toSpeech } from '../speech'
import { COME_BACK_SPEECH, ComeBack } from '../ui/ComeBack'
import { Logo } from '../ui/Logo'
import { OpenLink } from '../ui/OpenLink'
import { Screen } from '../ui/Screen'
import { Shot } from '../ui/Shot'

type Props = { id: ServiceId; check: boolean; onDone: (id: ServiceId) => void }

/** 넷플릭스가 아닌 서비스. 어디서 끊는지 한 줄과 바로가기만 보여 준다. */
export function Service({ id, check, onDone }: Props) {
  const service = SERVICES[id]
  const finish = () => {
    onDone(id)
    location.hash = to.list()
  }

  if (service.kind === 'script') {
    const title = '카드 회사에 물어보세요'
    return (
      <Screen
        title={title}
        speech={toSpeech([title, service.body, service.script, service.note])}
        footer={
          <button type="button" className="button button--main" onClick={finish}>
            물어봤어요
          </button>
        }
      >
        <p className="lead">{service.body}</p>
        <blockquote className="say">{service.script}</blockquote>
        <p className="note">{service.note}</p>
      </Screen>
    )
  }

  if (service.kind !== 'link') return null

  if (check) {
    const title = `${service.name}, 어떻게 됐나요?`
    return (
      <Screen title={title} speech={toSpeech([title, '끊었어요', '돈 나가는 게 아니었어요', '못 찾겠어요', '나중에 할게요', '순서 다시 보기'])}>
        <div className="choices">
          <button type="button" className="choice" onClick={finish}>
            끊었어요
          </button>
          <button type="button" className="choice" onClick={finish}>
            돈 나가는 게 아니었어요
          </button>
          <a className="choice" href={to.service('unknown')}>
            못 찾겠어요
          </a>
          <a className="choice" href={to.list()}>
            나중에 할게요
          </a>
        </div>
        <a className="quiet" href={to.service(id)}>
          순서 다시 보기
        </a>
      </Screen>
    )
  }

  const title = `${service.name} 끊는 곳`
  const lead = '열리면 이 순서로 찾아 누르세요.'
  return (
    <Screen
      title={title}
      speech={toSpeech([title, lead, ...service.path, service.avoid, service.tip, COME_BACK_SPEECH])}
      top={<Logo id={id} />}
      footer={<OpenLink url={service.open.url} label={service.open.label} next={to.serviceCheck(id)} />}
    >
      <p className="lead">{lead}</p>
      {service.shot && <Shot id={service.shot} />}
      <ol className="path">
        {service.path.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ol>
      {service.avoid && <p className="avoid">{service.avoid}</p>}
      {service.tip && <p className="note">{service.tip}</p>}
      <ComeBack />
    </Screen>
  )
}

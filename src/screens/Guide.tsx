import { Fragment } from 'react'
import {
  NETFLIX,
  NETFLIX_PHONE,
  STAGES,
  type Choice,
  type DoNode,
  type GuideNode,
  type NodeId,
  type Stage,
} from '../guide/netflix'
import { to } from '../route'
import { toSpeech } from '../speech'
import { COME_BACK_SPEECH, ComeBack } from '../ui/ComeBack'
import { OpenLink } from '../ui/OpenLink'
import { Picture } from '../ui/Picture'
import { Screen } from '../ui/Screen'
import { Shot } from '../ui/Shot'

/** 그림 속 번호와 같은 번호를 설명에도 붙인다. 장면이 바뀌어도 번호는 이어진다. */
const numbered = (scenes: DoNode['scenes']) => {
  let next = 1
  return scenes.map((scene) => {
    const first = next
    next += scene.lines.length
    return { ...scene, first }
  })
}

/** 넷플릭스에서 아직 못 하고 돌아왔을 때. 하던 화면으로 되돌아간다. */
const NOT_YET = '아직 못 했어요'

const speechOf = (node: GuideNode): string => {
  switch (node.kind) {
    case 'ask':
      return toSpeech([node.title, node.body, node.avoid, ...node.choices.map((choice) => choice.label), node.again && NOT_YET, '이 중에서 누르세요'])
    case 'do':
      return toSpeech([
        node.title,
        node.body,
        ...node.scenes.flatMap((scene) => scene.lines),
        node.avoid,
        node.note,
        COME_BACK_SPEECH,
        `이제 맨 아래 ${node.open.label}를 누르세요`,
      ])
    case 'call':
      return toSpeech([node.title, node.body, node.script, node.note])
    case 'done':
      return toSpeech([node.title, node.body, node.note])
  }
}

function Stages({ now }: { now: Stage }) {
  return (
    <ol className="stages" aria-label={`3단계 중 ${now}단계`}>
      {STAGES.map((name, index) => {
        const step = index + 1
        const state = step < now ? 'past' : step === now ? 'now' : 'next'
        return (
          <li key={name} className={`stage stage--${state}`} aria-current={state === 'now' ? 'step' : undefined}>
            <span className="stage__number">{step}</span>
            <span className="stage__name">{name}</span>
          </li>
        )
      })}
    </ol>
  )
}

function Choices({ choices }: { choices: Choice[] }) {
  return (
    <div className="choices">
      {choices.map((choice) => (
        <a key={choice.label} className="choice" href={to.guide(choice.to)}>
          {choice.label}
        </a>
      ))}
    </div>
  )
}

/** onRestart 는 끊은 것으로 잘못 눌렀을 때 되돌린다. */
export function Guide({ id, onRestart }: { id: NodeId; onRestart: () => void }) {
  const node = NETFLIX[id]
  const common = {
    title: node.title,
    speech: speechOf(node),
    top: 'stage' in node ? <Stages now={node.stage} /> : undefined,
  }
  const body = node.body && <p className="lead">{node.body}</p>
  const avoid = 'avoid' in node && node.avoid && <p className="avoid">{node.avoid}</p>
  const note = node.note && <p className="note">{node.note}</p>

  switch (node.kind) {
    case 'ask':
      return (
        <Screen {...common}>
          {node.shot && <Shot id={node.shot} />}
          {avoid}
          {body}
          <Choices choices={node.choices} />
          {node.again && (
            <a className="quiet" href={to.guide(node.again)}>
              {NOT_YET}
            </a>
          )}
          {note}
        </Screen>
      )

    case 'do':
      return (
        <Screen
          {...common}
          footer={<OpenLink url={node.open.url} label={node.open.label} next={to.guide(node.after)} />}
        >
          {body}
          {numbered(node.scenes).map(({ picture, lines, first }) => (
            <Fragment key={first}>
              {picture && <Picture id={picture} first={first} />}
              <ol className="steps" start={first}>
                {lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
            </Fragment>
          ))}
          {avoid}
          {note}
          <ComeBack />
          <p className="small">그림은 실제 화면과 조금 다를 수 있어요.</p>
        </Screen>
      )

    case 'call':
      return (
        <Screen
          {...common}
          footer={
            <a className="button button--main" href={NETFLIX_PHONE.href}>
              전화 걸기 {NETFLIX_PHONE.label}
            </a>
          }
        >
          {body}
          <blockquote className="say">{node.script}</blockquote>
          {note}
          <h2>전화한 다음에</h2>
          <Choices choices={node.choices} />
        </Screen>
      )

    case 'done':
      return (
        <Screen
          {...common}
          footer={
            <a className="button button--main" href={to.list()}>
              내 목록으로
            </a>
          }
        >
          {body}
          {note}
          <a className="phone" href={NETFLIX_PHONE.href}>
            {NETFLIX_PHONE.label}
          </a>
          <button type="button" className="quiet" onClick={onRestart}>
            아직 못 끊었어요
          </button>
        </Screen>
      )
  }
}

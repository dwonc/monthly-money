import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PAGES, type PageId, type Part } from '../demo/pages'
import { next, type Item, type Step } from '../demo/rules'
import { STAGES } from '../guide/netflix'
import { toSpeech } from '../speech'
import { Screen } from '../ui/Screen'

type Box = { left: number; top: number; width: number; height: number }
type Seen = Item & { box: Box }

/** 앱처럼 화면에 보이는 글자와 자리를 읽는다. 어느 연습 화면인지는 모르는 채로 판단한다. */
function read(phone: HTMLElement): Seen[] {
  const origin = phone.getBoundingClientRect()
  return [...phone.querySelectorAll<HTMLElement>('[data-part]')].map((el) => {
    const { left, top, width, height } = el.getBoundingClientRect()
    return {
      text: el.dataset.text ?? '',
      input: el.dataset.input as Item['input'],
      filled: el.dataset.filled === 'true',
      box: { left: left - origin.left, top: top - origin.top, width, height },
    }
  })
}

const NAME = '누를 곳을 그려 주는 앱, 연습해 보기'
const LEAD = '진짜 넷플릭스가 아니라 연습용이에요. 칸을 누르면 예시 글자가 채워져요. 아무것도 보내지 않아요.'

/** 화면 위에 누를 곳을 그려 주면 어떤지 눌러 보는 체험판. */
export function Demo() {
  const [page, setPage] = useState<PageId>('form')
  const [filled, setFilled] = useState<string[]>([])
  const [wrong, setWrong] = useState('')
  const [step, setStep] = useState<Step<Seen> | null>(null)
  const phone = useRef<HTMLDivElement>(null)
  const { parts, after, why } = PAGES[page]

  const go = (to: PageId) => {
    // 해지 양식 안에서 오갈 때만 채운 것이 남는다.
    if (to !== 'when' && to !== 'formReady') setFilled([])
    setWrong('')
    setPage(to)
  }

  useLayoutEffect(() => {
    if (!phone.current) return
    const look = () => phone.current && setStep(next(read(phone.current)))
    look()
    const watcher = new ResizeObserver(look)
    watcher.observe(phone.current)
    return () => watcher.disconnect()
  }, [page, filled])

  const waiting = after && parts.every((part) => part.kind !== 'input' || filled.includes(part.text))
  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => {
      setFilled([])
      setPage(after)
    }, 1200)
    return () => clearTimeout(timer)
  }, [waiting, after])

  const press = (part: Part) => {
    if (part.kind === 'input') {
      setWrong('')
      setFilled((now) => (now.includes(part.text) ? now : [...now, part.text]))
    } else if (part.text === step?.avoid?.text) {
      setWrong('✕ 친 단추예요. 진짜였다면 돈이 나갈 수 있어요')
    } else if ('to' in part && part.to && part.text === step?.target?.text) {
      go(part.to)
    } else {
      setWrong('노란 테두리가 있는 곳을 누르세요')
    }
  }

  const finished = page === 'done'
  return (
    <Screen title={NAME} speech={toSpeech([NAME, LEAD, step?.say, step?.note, why])} home={false}>
      <p className="lead">{LEAD}</p>
      <div className="demo" ref={phone}>
        <div className="demo__banner" role="status">
          <p className="demo__stage">
            {finished ? '3단계 모두 끝' : step ? `3단계 중 ${step.stage}단계 · ${STAGES[step.stage - 1]}` : '화면을 읽고 있어요'}
          </p>
          <p className="demo__say">{finished ? '이렇게 끝까지 데려다줘요' : step?.say}</p>
          {(wrong || step?.note) && <p className="demo__note">{wrong || step?.note}</p>}
        </div>
        <div className="demo__page">
          <p className="demo__label">연습용 화면</p>
          {parts.map((part) => {
            const marks = {
              'data-part': part.kind,
              'data-text': part.text,
              'data-input': part.kind === 'input' ? (part.password ? 'password' : 'text') : undefined,
              'data-filled': filled.includes(part.text),
            }
            if (part.kind === 'title') return <h2 key={part.text} {...marks}>{part.text}</h2>
            if (part.kind === 'text') return <p key={part.text} {...marks}>{part.text}</p>
            return (
              <button key={part.text} type="button" className={`demo__${part.kind}`} onClick={() => press(part)} {...marks}>
                {part.kind === 'input' && filled.includes(part.text) ? part.sample : part.text}
              </button>
            )
          })}
        </div>
        {step?.target && <span className="demo__mark" style={step.target.box} />}
        {step?.avoid && <span className="demo__avoid" style={step.avoid.box} />}
      </div>
      <p className="note">{why}</p>
      {(finished || page === 'already') && (
        <div className="choices">
          <button type="button" className="choice" onClick={() => go('form')}>
            처음부터 다시
          </button>
          {finished && (
            <button type="button" className="choice" onClick={() => go('already')}>
              이미 해지된 계정이면?
            </button>
          )}
        </div>
      )}
    </Screen>
  )
}

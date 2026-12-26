import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import film from '../assets/live-guide.mp4'
import poster from '../assets/live-guide.jpg'
import { PAGES, type PageId, type Part } from '../demo/pages'
import { next, type Item, type Step } from '../demo/rules'
import { STAGES } from '../guide/netflix'
import { toSpeech } from '../speech'
import { Screen } from '../ui/Screen'

type Seen = Item & { el: HTMLElement; box: { left: number; top: number; width: number; height: number } }

/** 앱처럼 화면에 보이는 글자와 자리를 읽는다. 어느 연습 화면인지는 모르는 채로 판단한다. */
function read(phone: HTMLElement): Seen[] {
  const origin = phone.getBoundingClientRect()
  return [...phone.querySelectorAll<HTMLElement>('.demo__page > *')].map((el) => {
    const { left, top, width, height } = el.getBoundingClientRect()
    return {
      el,
      text: el.textContent ?? '',
      input: el.dataset.input as Item['input'],
      filled: el.dataset.filled === 'true',
      box: { left: left - origin.left - phone.clientLeft, top: top - origin.top - phone.clientTop, width, height },
    }
  })
}

/** 누를 곳이 화면 밖이거나 다른 것에 가렸으면 어디로 밀지. */
function scrollHint(target: Element): string {
  const { left, top, width, height } = target.getBoundingClientRect()
  const middle = top + height / 2
  if (target.contains(document.elementFromPoint(left + width / 2, middle))) return ''
  return middle > innerHeight / 2 ? '↓ 화면을 위로 밀면 아래에 있어요' : '↑ 화면을 아래로 밀면 위에 있어요'
}

const NAME = '폰 위의 내비게이션'
const TOP = '누를 곳을 화면 위에 그려 줘요. 아래에서 직접 눌러 보세요.'
const FILM =
  '실제 휴대폰에서 찍은 영상이에요. 번호와 자판은 가리고, 개인정보가 나오는 부분은 잘라 냈어요. 넷플릭스와 관계없이 만든 실험이에요.'
const LEAD = '노란 테두리만 따라 누르세요. 아무것도 보내지 않아요.'

/** 화면 위에 누를 곳을 그려 주면 어떤지 눌러 보는 체험판. */
export function Demo() {
  const [page, setPage] = useState<PageId>('form')
  const [filled, setFilled] = useState<string[]>([])
  const [wrong, setWrong] = useState('')
  const [step, setStep] = useState<Step<Seen> | null>(null)
  const [hint, setHint] = useState('')
  const phone = useRef<HTMLDivElement>(null)
  const shown = useRef<PageId>('form')
  const { parts, after, why } = PAGES[page]

  const go = (to: PageId) => {
    // 해지 양식 안에서 오갈 때만 채운 것이 남는다.
    if (to !== 'when' && to !== 'formReady') setFilled([])
    setWrong('')
    setPage(to)
  }

  useLayoutEffect(() => {
    const root = phone.current
    if (!root) return
    // 새 화면은 휴대폰에서 새로 열린 것처럼 맨 위부터 보인다.
    if (shown.current !== page) root.scrollIntoView()
    shown.current = page

    let now: Step<Seen> | null = null
    const checkScroll = () => setHint(now?.target ? scrollHint(now.target.el) : '')
    const look = () => {
      now = next(read(root))
      setStep(now)
      checkScroll()
    }
    look()
    const watcher = new ResizeObserver(look)
    watcher.observe(root)
    window.addEventListener('scroll', checkScroll, { passive: true })
    return () => {
      watcher.disconnect()
      window.removeEventListener('scroll', checkScroll)
    }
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
    } else if ('stop' in part && part.stop) {
      setWrong(`✕ 친 단추예요. ${part.stop}`)
    } else if ('to' in part && part.to && part.text === step?.target?.text) {
      go(part.to)
    } else {
      setWrong(hint ? '' : '노란 테두리가 있는 곳을 누르세요')
    }
  }

  const finished = page === 'done'
  const note = wrong || step?.note
  return (
    <Screen title={NAME} speech={toSpeech([NAME, TOP, FILM, LEAD, step?.say, step?.note, why])} home={false} tellMore={false}>
      <p className="lead">{TOP}</p>
      <video
        className="film"
        src={film}
        poster={poster}
        width={600}
        height={1086}
        aria-label="앱이 넷플릭스 화면에 누를 곳을 그려 주는 영상"
        controls
        muted
        playsInline
        preload="metadata"
      />
      <p className="small">{FILM}</p>
      <h2>직접 해 보기</h2>
      <p className="lead">{LEAD}</p>
      <div className="demo" ref={phone}>
        <div className="demo__banner" role="status">
          <p className="demo__stage">
            {finished ? '3단계 모두 끝' : step ? `3단계 중 ${step.stage}단계 · ${STAGES[step.stage - 1]}` : '화면을 읽고 있어요'}
          </p>
          <p className="demo__say">{finished ? '이렇게 끝까지 데려다줘요' : step?.say}</p>
          {note && <p className="demo__note">{note}</p>}
          {hint && <p className="demo__hint">{hint}</p>}
        </div>
        <div className="demo__page">
          <p className="demo__label">진짜 넷플릭스가 아닌 연습용</p>
          {parts.map((part) => {
            if (part.kind === 'title') return <h2 key={part.text}>{part.text}</h2>
            if (part.kind === 'text') return <p key={part.text}>{part.text}</p>
            const done = filled.includes(part.text)
            return (
              <button
                key={part.text}
                type="button"
                className={`demo__${part.kind}`}
                data-input={part.kind === 'input' ? (part.password ? 'password' : 'text') : undefined}
                data-filled={done}
                onClick={() => press(part)}
              >
                {part.kind === 'input' && done ? part.sample : part.text}
              </button>
            )
          })}
        </div>
        {step?.target && !hint && <span className="demo__mark" style={step.target.box} />}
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

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { NAME } from '../name'
import { to } from '../route'
import { canSpeak, useSpeech } from '../speech'

type Props = {
  title: string
  /** 읽어 주세요 단추가 읽을 글 */
  speech: string
  /** 내 목록으로 가는 길을 보일지 */
  home?: boolean
  /** 제목 위에 놓는 것(단계 표시) */
  top?: ReactNode
  children?: ReactNode
  /** 화면 아래에 붙어 있는 단추 */
  footer?: ReactNode
  /** 아래에 글이 더 있다고 알려 줄지. 어디로 밀지 스스로 알려 주는 화면은 끈다 */
  tellMore?: boolean
}

/**
 * 아래에 붙은 단추 밑으로 글이 더 이어지는지.
 * 그림이 단추 바로 위에서 끝나면 다 본 줄 알고 설명을 지나치기 쉽다.
 */
function useMoreBelow() {
  const end = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)

  useEffect(() => {
    if (!end.current) return
    const watcher = new IntersectionObserver(([entry]) => setMore(!entry.isIntersecting), {
      rootMargin: '0px 0px 40px',
    })
    watcher.observe(end.current)
    return () => watcher.disconnect()
  }, [])

  return { end, more }
}

export function Screen({ title, speech, home = true, top, children, footer, tellMore = true }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const { speaking, toggle } = useSpeech(speech)
  const { end, more: below } = useMoreBelow()
  const more = below && tellMore

  // 화면이 바뀌면 맨 위부터 보이고, 화면 읽기 프로그램도 제목부터 읽게 한다.
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [title])

  return (
    <div className="screen">
      <header className="bar">
        {home ? (
          <a className="bar__home" href={to.list()}>
            내 목록
          </a>
        ) : (
          <span className="bar__name">{NAME}</span>
        )}
        {canSpeak && (
          <button type="button" className="bar__speak" aria-pressed={speaking} onClick={toggle}>
            {speaking ? '그만 듣기' : '읽어 주세요'}
          </button>
        )}
      </header>
      <main className="main">
        {top}
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        {children}
      </main>
      {(footer || more) && (
        <footer className="actions">
          {more && (
            <p className="more" aria-hidden="true">
              아래에 더 있어요
            </p>
          )}
          {footer}
        </footer>
      )}
      <div ref={end} />
    </div>
  )
}

import { useEffect, useRef, type ReactNode } from 'react'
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
}

export function Screen({ title, speech, home = true, top, children, footer }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const { speaking, toggle } = useSpeech(speech)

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
          <span className="bar__name">매달 나가는 돈 찾기</span>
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
      {footer && <footer className="actions">{footer}</footer>}
    </div>
  )
}

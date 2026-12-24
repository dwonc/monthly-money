import type { ServiceId } from '../services'

/** 앱 아이콘처럼 알아보게 하는 표시. 도형은 Simple Icons(CC0), 없는 것은 이름을 글자로 쓴다. */
const SHAPES: Partial<Record<ServiceId, string>> = {
  netflix: 'm5.398 0 8.348 23.602c2.346.059 4.856.398 4.856.398L10.113 0H5.398zm8.489 0v9.172l4.715 13.33V0h-4.715zM5.398 1.5V24c1.873-.225 2.81-.312 4.715-.398V14.83L5.398 1.5z',
  youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  naver: 'M16.273 12.845 7.376 0H0v24h7.726V11.156L16.624 24H24V0h-7.727v12.845Z',
  play: 'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z',
}
const WORDS: Partial<Record<ServiceId, string>> = {
  coupang: '쿠팡',
  tving: 'TVING',
  wavve: 'wavve',
  disney: 'Disney+',
  unknown: '?',
}

export function Logo({ id }: { id: ServiceId }) {
  return (
    <span className={`logo logo--${id}`} aria-hidden="true">
      {SHAPES[id] ? (
        <svg viewBox="0 0 24 24">
          <path d={SHAPES[id]} />
          {id === 'play' && (
            <g aria-hidden="true">
              <path
                className="logo__play-tip"
                d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594z"
              />
              <path
                className="logo__play-top"
                d="M13.544 10.989l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973z"
              />
              <path
                className="logo__play-bottom"
                d="M13.544 13.056l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"
              />
            </g>
          )}
        </svg>
      ) : (
        <span className="logo__word">{WORDS[id]}</span>
      )}
    </span>
  )
}

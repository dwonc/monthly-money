import { useEffect, useState } from 'react'
import { isKakaoInApp } from './kakao'
import { EMPTY, markDone, togglePick, unmarkDone } from './progress'
import { parseRoute, to } from './route'
import { Demo } from './screens/Demo'
import { Guide } from './screens/Guide'
import { KakaoGate } from './screens/KakaoGate'
import { List } from './screens/List'
import { Pick } from './screens/Pick'
import { Service } from './screens/Service'
import { followHash, update, useHash, useProgress } from './store'

export function App() {
  const progress = useProgress()
  const route = parseRoute(useHash())
  const [inKakao, setInKakao] = useState(() => isKakaoInApp(navigator.userAgent))

  // 카톡 창에서는 옮겨 간 다음에 시작한다. 먼저 시작하면 주소에 첫 화면이 붙어 이어 하기가 안 된다.
  useEffect(() => {
    if (!inKakao) return followHash()
  }, [inKakao])

  if (inKakao) return <KakaoGate onStay={() => setInKakao(false)} />

  switch (route.name) {
    case 'entry':
      return null
    case 'pick':
      return <Pick progress={progress} onToggle={(id) => update((now) => togglePick(now, id))} />
    case 'list':
      return (
        <List
          progress={progress}
          onReset={() => {
            update(() => EMPTY)
            location.hash = to.pick()
          }}
        />
      )
    case 'service':
      return (
        <Service id={route.id} check={route.check} onDone={(id) => update((now) => markDone(now, id))} />
      )
    case 'demo':
      return <Demo />
    case 'guide':
      return (
        <Guide
          id={route.node}
          onRestart={() => {
            update((now) => unmarkDone(now, 'netflix'))
            location.hash = to.guide('start')
          }}
        />
      )
  }
}

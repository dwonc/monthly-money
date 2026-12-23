import { useEffect } from 'react'
import { externalBrowserUrl } from '../kakao'
import { toSpeech } from '../speech'
import { Screen } from '../ui/Screen'

/** 카톡 안에서 열렸을 때. 저절로 옮겨 보고, 안 옮겨지면 고르게 한다. */
export function KakaoGate({ onStay }: { onStay: () => void }) {
  const url = externalBrowserUrl(location.href)
  const title = '인터넷 창에서 열게요'
  const body = '카톡 안에서는 하던 데를 잃어버리기 쉬워요.'

  useEffect(() => {
    location.href = url
  }, [url])

  return (
    <Screen
      title={title}
      home={false}
      speech={toSpeech([title, body])}
      footer={
        <a className="button button--main" href={url}>
          인터넷 창으로 열기
        </a>
      }
    >
      <p className="lead">{body}</p>
      <button type="button" className="quiet" onClick={onStay}>
        그냥 여기서 할래요
      </button>
    </Screen>
  )
}

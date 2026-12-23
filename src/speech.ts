import { useEffect, useState } from 'react'

export const canSpeak = 'speechSynthesis' in globalThis

/** 읽을 때 걸리는 따옴표를 빼고, 문장 사이가 끊기게 잇는다. */
export const toSpeech = (parts: (string | undefined)[]): string =>
  parts
    .filter((part) => part !== undefined)
    .map((part) => part.replace(/['"]/g, '').trim())
    .map((part) => (/[.?!]$/.test(part) ? part : `${part}.`))
    .join(' ')

/** 휴대폰에 들어 있는 한국어 음성으로 읽는다. 화면이 바뀌면 멈춘다. */
export function useSpeech(text: string) {
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    if (!canSpeak) return
    return () => {
      speechSynthesis.cancel()
      setSpeaking(false)
    }
  }, [text])

  const toggle = () => {
    speechSynthesis.cancel()
    if (speaking) {
      setSpeaking(false)
      return
    }
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'ko-KR'
    utterance.rate = 0.9
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    setSpeaking(true)
    speechSynthesis.speak(utterance)
  }

  return { speaking, toggle }
}

/** 진행 상황 한 벌. 화면 이동과 단추가 바꾸고, 바뀔 때마다 휴대폰에 저장한다. */
import { useSyncExternalStore } from 'react'
import { entryHash, loadProgress, saveProgress, visit, type Progress } from './progress'
import { parseRoute } from './route'

let progress = loadProgress()
const listeners = new Set<() => void>()

export function update(change: (now: Progress) => Progress): void {
  progress = change(progress)
  saveProgress(progress)
  listeners.forEach((listener) => listener())
}

const subscribeProgress = (onChange: () => void) => {
  listeners.add(onChange)
  return () => listeners.delete(onChange)
}
const subscribeHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export const useProgress = () => useSyncExternalStore(subscribeProgress, () => progress)
export const useHash = () => useSyncExternalStore(subscribeHash, () => location.hash)

/** 화면을 옮길 때마다 기억하고, 링크를 새로 열었으면(# 이 비었으면) 하던 데로 보낸다. */
export function followHash(): () => void {
  const follow = () => {
    if (parseRoute(location.hash).name === 'entry') location.replace(entryHash(progress))
    else update((now) => visit(now, location.hash))
  }
  follow()
  return subscribeHash(follow)
}

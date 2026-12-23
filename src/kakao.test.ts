import { expect, it } from 'vitest'
import { externalBrowserUrl, isKakaoInApp } from './kakao'

const CHROME = 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36'

it('카톡 안의 창만 알아본다', () => {
  expect(isKakaoInApp(`${CHROME} KAKAOTALK 26.6.5`)).toBe(true)
  expect(isKakaoInApp(CHROME)).toBe(false)
})

it('주소의 # 까지 온전히 넘긴다', () => {
  expect(externalBrowserUrl('https://example.com/?a=1&b=2#/list')).toBe(
    'kakaotalk://web/openExternal?url=https%3A%2F%2Fexample.com%2F%3Fa%3D1%26b%3D2%23%2Flist',
  )
})

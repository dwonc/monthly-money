import { expect, it } from 'vitest'
import { toSpeech } from './speech'

it('따옴표를 빼고 문장마다 끊어 읽게 한다', () => {
  expect(toSpeech(["'해지 완료'를 누르세요", undefined, '끝났나요?'])).toBe('해지 완료를 누르세요. 끝났나요?')
})

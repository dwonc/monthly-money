import { expect, test } from 'vitest'
import html from '../index.html?raw'
import { NAME } from './name'

test('카톡 카드에 보이는 이름과 돌아오라고 안내하는 이름이 같다', () => {
  expect(html).toContain(`<meta property="og:title" content="${NAME}" />`)
})

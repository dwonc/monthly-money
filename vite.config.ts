import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/**
 * 카톡 카드 그림은 전체 주소로 적어야 뜬다. 주소는 배포할 때 Vercel 이 알려 준다.
 * 길을 잃으면 카톡방에서 이 카드를 찾아 누르게 되므로 눈에 띄어야 한다.
 */
const kakaoCard = (): Plugin => ({
  name: 'kakao-card',
  transformIndexHtml() {
    const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
    if (!site) return
    return [
      { tag: 'meta', attrs: { property: 'og:url', content: `https://${site}/` }, injectTo: 'head' },
      { tag: 'meta', attrs: { property: 'og:image', content: `https://${site}/card.png` }, injectTo: 'head' },
    ]
  },
})

export default defineConfig({
  plugins: [react(), kakaoCard()],
  test: { include: ['src/**/*.test.ts'] },
})

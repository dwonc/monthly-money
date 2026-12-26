/**
 * 휴대폰에서 실제로 찍은 화면. 알아보는 데 필요한 조각만 잘라 쓴다.
 * 개인정보가 보이는 조각은 넣지 않는다. 조각 사이는 띄워서, 이어진 한 화면처럼 보이지 않게 한다.
 */
import coupangMenu from '../assets/coupang-menu.webp'
import notice from '../assets/netflix-already-notice.webp'
import restart from '../assets/netflix-already-restart.webp'

/** avoid 는 누르면 안 되는 단추. mark 는 누를 곳의 가운데로, 그림 크기에 대한 백분율 */
export type Piece = {
  src: string
  width: number
  height: number
  alt: string
  avoid?: true
  mark?: { left: number; top: number }
}

export const SHOTS = {
  already: [
    { src: notice, width: 720, height: 124, alt: "넷플릭스에 나온 말: '멤버십이 이미 해지되었습니다'" },
    { src: restart, width: 720, height: 125, alt: "누르면 안 되는 단추: '멤버십 재시작'", avoid: true },
  ],
  coupang: [
    {
      src: coupangMenu,
      width: 720,
      height: 99,
      alt: '쿠팡 맨 아래 메뉴. 네 번째 사람 그림을 누르세요.',
      mark: { left: 84, top: 50 },
    },
  ],
} satisfies Record<string, Piece[]>

export type ShotId = keyof typeof SHOTS

/** 넷플릭스에서 실제로 찍은 화면. 필요한 곳만 잘라 쓰고 개인정보가 보이는 것은 넣지 않는다. */
import already from '../assets/netflix-already.webp'

export const SHOTS = {
  already: {
    src: already,
    width: 720,
    height: 623,
    alt: "넷플릭스 계정 화면. 노란 띠에 '멤버십이 이미 해지되었습니다', 그 아래 '멤버십 재시작' 단추가 있어요.",
    /** 누르면 안 되는 단추의 자리. 그림 크기에 대한 백분율 */
    avoid: { top: 81, left: 6.5, width: 87, height: 14.5 },
  },
} as const

export type ShotId = keyof typeof SHOTS

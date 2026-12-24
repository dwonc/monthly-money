/**
 * 휴대폰에서 실제로 찍은 넷플릭스 화면. 알아보는 데 필요한 조각만 잘라 쓴다.
 * 개인정보가 보이는 조각은 넣지 않는다. 조각 사이는 띄워서, 이어진 한 화면처럼 보이지 않게 한다.
 */
import notice from '../assets/netflix-already-notice.webp'
import restart from '../assets/netflix-already-restart.webp'

/** avoid 는 누르면 안 되는 단추 */
type Piece = { src: string; width: number; height: number; alt: string; avoid?: true }

export const SHOTS = {
  already: [
    { src: notice, width: 720, height: 124, alt: "넷플릭스에 나온 말: '멤버십이 이미 해지되었습니다'" },
    { src: restart, width: 720, height: 125, alt: "누르면 안 되는 단추: '멤버십 재시작'", avoid: true },
  ],
} satisfies Record<string, Piece[]>

export type ShotId = keyof typeof SHOTS

import { NAME } from '../name'

const TITLE = '다 하면 이리로 돌아오세요'
const HOW = `카톡에서 '${NAME}'를 다시 누르면 하던 데부터 이어져요.`

export const COME_BACK_SPEECH = `${TITLE}. ${HOW}`

/** 바깥 화면으로 보내기 전에 돌아오는 길부터 알려 준다. 헤매도 카톡의 링크 하나만 기억하면 된다. */
export function ComeBack() {
  return (
    <div className="back">
      <strong className="back__title">{TITLE}</strong>
      <p className="back__how">{HOW}</p>
    </div>
  )
}

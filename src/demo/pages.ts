/**
 * 연습용 화면. 갤럭시에서 실제로 만난 넷플릭스 화면의 차례와 단추 이름만 옮겼다.
 * 상표와 모양은 따라 하지 않는다. 진짜로 알고 번호를 넣으면 안 된다.
 */
export type Part =
  | { kind: 'title' | 'text'; text: string }
  | { kind: 'input'; text: string; sample: string; password?: true }
  /** stop 은 누르면 안 되는 단추를 눌렀을 때 알려 줄 까닭 */
  | { kind: 'button' | 'main' | 'choice'; text: string; to?: PageId; stop?: string }

export type PageId = 'form' | 'when' | 'formReady' | 'bounced' | 'request' | 'code' | 'confirm' | 'done' | 'already'
export type Page = {
  parts: Part[]
  /** 칸을 다 채우면 저절로 넘어갈 곳 */
  after?: PageId
  /** 보는 사람에게 하는 설명. 앱에는 나오지 않는다 */
  why: string
}

const PHONE: Part = { kind: 'input', text: '이메일 주소 또는 휴대폰 번호', sample: '010-0000-0000' }
const PASSWORD: Part = { kind: 'input', text: '비밀번호', sample: '••••••••', password: true }

export const PAGES: Record<PageId, Page> = {
  form: {
    parts: [
      { kind: 'title', text: '멤버십 해지' },
      PHONE,
      PASSWORD,
      { kind: 'choice', text: '해지 시기 선택', to: 'when' },
      { kind: 'main', text: '해지 완료하기', to: 'bounced' },
    ],
    why: '칸을 누르면 예시 글자가 채워져요. 실제로는 갤럭시에 깐 앱이 진짜 넷플릭스 화면의 글자와 자리를 읽고, 그 위에 이렇게 그려요.',
  },
  when: {
    parts: [
      { kind: 'title', text: '해지 시기 선택' },
      { kind: 'button', text: '이번 결제 주기의 마지막 날', to: 'formReady' },
      { kind: 'button', text: '즉시(근거 필요)', stop: '근거를 내야 해서 더 어려워요' },
    ],
    why: '고르면 안 되는 쪽에는 ✕를 쳐요.',
  },
  formReady: {
    parts: [
      { kind: 'title', text: '멤버십 해지' },
      PHONE,
      PASSWORD,
      { kind: 'choice', text: '해지 시기 선택', to: 'when' },
      { kind: 'text', text: '회원님의 멤버십은 이번 결제 주기의 마지막 날에 해지됩니다.' },
      { kind: 'main', text: '해지 완료하기', to: 'bounced' },
    ],
    why: '다 채웠을 때만 빨간 단추를 누르라고 해요.',
  },
  bounced: {
    parts: [
      { kind: 'title', text: '로그인' },
      PHONE,
      PASSWORD,
      { kind: 'main', text: '로그인' },
      { kind: 'button', text: '로그인 코드 사용하기', to: 'request' },
      { kind: 'button', text: '지금 가입하세요.', stop: '가입하면 돈이 또 나갈 수 있어요' },
    ],
    why: '실제로 써 보니 해지 단추를 눌러도 로그인 창으로 돌아왔어요. 여기서 길을 잃지 않게 넣었어요.',
  },
  request: {
    parts: [
      { kind: 'title', text: '로그인' },
      PHONE,
      { kind: 'main', text: '로그인 코드 받기', to: 'code' },
      { kind: 'button', text: '비밀번호 사용하기' },
    ],
    why: '비밀번호를 몰라도 문자로 들어갈 수 있어요.',
  },
  code: {
    parts: [
      { kind: 'title', text: '문자 메시지를 확인해 코드를 입력하세요' },
      { kind: 'input', text: '숫자 네 자리', sample: '1 2 3 4' },
      { kind: 'button', text: '코드 다시 받기.' },
    ],
    after: 'confirm',
    why: '숫자를 다 넣으면 저절로 넘어가요.',
  },
  confirm: {
    parts: [
      { kind: 'title', text: '멤버십 해지' },
      { kind: 'main', text: '해지 완료', to: 'done' },
      { kind: 'button', text: '1개월간 일시정지', stop: '끊는 게 아니라서 다시 돈이 나가요' },
    ],
    why: '이 화면은 넷플릭스 도움말을 보고 만들었어요. 실제 화면으로는 아직 확인하지 못했어요.',
  },
  done: { parts: [{ kind: 'title', text: '연습이 끝났어요' }], why: '진짜로 해지된 것은 없어요.' },
  already: {
    parts: [
      { kind: 'text', text: '멤버십이 이미 해지되었습니다.' },
      { kind: 'title', text: '계정' },
      { kind: 'button', text: '멤버십 재시작', stop: '진짜였다면 돈이 또 나가요' },
    ],
    why: '해지한 적이 없는 계정에도 이렇게 나와요. 그래서 끝났다고 하지 않고, 다른 계정을 찾아보라고 해요.',
  },
}

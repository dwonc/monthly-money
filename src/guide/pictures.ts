/**
 * 넷플릭스 화면을 알아볼 만큼만 간추린 그림.
 * mark 는 누르거나 채울 곳의 순서이고, 같은 장면의 설명 줄과 짝이 맞아야 한다(netflix.test.ts 가 검사).
 * avoid 는 누르면 안 되는 곳이다.
 */
export type Part = {
  kind: 'heading' | 'field' | 'select' | 'button' | 'plain' | 'radio' | 'message' | 'digits'
  text: string
  mark?: number
  avoid?: true
  /** radio 가 골라진 상태인지 */
  on?: true
}
export type Picture = { alt: string; tone: 'dark' | 'light'; parts: Part[] }

export const PICTURES = {
  cancelForm: {
    alt: '넷플릭스 멤버십 해지 화면. 위에서부터 번호, 비밀번호, 해지 시기, 빨간 단추가 있어요.',
    tone: 'dark',
    parts: [
      { kind: 'heading', text: '멤버십 해지' },
      { kind: 'field', text: '이메일 주소 또는 휴대폰 번호', mark: 1 },
      { kind: 'field', text: '비밀번호', mark: 2 },
      { kind: 'select', text: '이번 결제 주기의 마지막 날', mark: 3 },
      { kind: 'button', text: '해지 완료하기', mark: 4 },
    ],
  },
  login: {
    alt: '넷플릭스 로그인 화면. 휴대폰 번호 칸 아래에 빨간 다음 단추가 있어요.',
    tone: 'dark',
    parts: [
      { kind: 'heading', text: '로그인 정보를 입력하세요' },
      { kind: 'field', text: '이메일 주소 또는 휴대폰 번호', mark: 1 },
      { kind: 'button', text: '다음', mark: 2 },
    ],
  },
  code: {
    alt: '문자로 온 숫자를 넷플릭스 화면에 옮겨 넣는 그림.',
    tone: 'dark',
    parts: [
      { kind: 'message', text: '문자 메시지' },
      { kind: 'digits', text: '1234', mark: 1 },
    ],
  },
  loginEmail: {
    alt: '넷플릭스 로그인 화면. 이메일 주소 칸 아래에 빨간 다음 단추가 있어요.',
    tone: 'dark',
    parts: [
      { kind: 'heading', text: '로그인 정보를 입력하세요' },
      { kind: 'field', text: '이메일 주소 또는 휴대폰 번호', mark: 1 },
      { kind: 'button', text: '다음', mark: 2 },
    ],
  },
  codeEmail: {
    alt: '이메일로 온 숫자를 넷플릭스 화면에 옮겨 넣는 그림.',
    tone: 'dark',
    parts: [
      { kind: 'message', text: '이메일' },
      { kind: 'digits', text: '1234', mark: 1 },
    ],
  },
  reset: {
    alt: '넷플릭스 비밀번호 바꾸기 화면. 문자 메시지를 고르고 번호를 넣은 뒤 빨간 문자 받기 단추를 눌러요.',
    tone: 'light',
    parts: [
      { kind: 'radio', text: '이메일 주소' },
      { kind: 'radio', text: '문자 메시지(SMS)', on: true, mark: 1 },
      { kind: 'field', text: '휴대폰 번호', mark: 2 },
      { kind: 'button', text: '문자 받기', mark: 3 },
    ],
  },
  newPassword: {
    alt: '문자로 온 숫자를 넣고 새 비밀번호를 두 번 넣는 그림.',
    tone: 'light',
    parts: [
      { kind: 'digits', text: '1234', mark: 1 },
      { kind: 'field', text: '새 비밀번호', mark: 2 },
      { kind: 'field', text: '새 비밀번호 한 번 더' },
    ],
  },
  cancelConfirm: {
    alt: '넷플릭스 해지 화면. 해지 완료 단추를 누르고, 1개월간 일시정지는 누르지 않아요.',
    tone: 'light',
    parts: [
      { kind: 'heading', text: '멤버십 해지' },
      { kind: 'button', text: '해지 완료', mark: 1 },
      { kind: 'plain', text: '1개월간 일시정지', avoid: true },
    ],
  },
} satisfies Record<string, Picture>

export type PictureId = keyof typeof PICTURES

/** 체험판의 판단 규칙. 화면에 보이는 글자만 읽고 다음에 누를 곳을 정한다. */
export type Item = { text: string; input?: 'text' | 'password'; filled?: boolean }
export type Step<T extends Item = Item> = { stage: 1 | 2 | 3; say: string; note?: string; target?: T; avoid?: T }

export function next<T extends Item>(screen: T[]): Step<T> | null {
  const find = (text: string) => screen.find((item) => !item.input && item.text === text)
  const has = (part: string) => screen.some((item) => !item.input && item.text.includes(part))
  const empty = screen.find((item) => item.input && !item.filled)

  const restart = find('멤버십 재시작')
  if (restart) {
    return { stage: 3, say: '이 계정은 돈이 안 나가요. 그래도 돈이 나가면 다른 계정이 있는 거예요', avoid: restart }
  }

  const finishForm = find('해지 완료하기')
  if (finishForm) {
    if (empty?.input === 'password') {
      return { stage: 1, say: '비밀번호를 넣으세요', note: '비밀번호는 저장하거나 보내지 않아요. 안심하고 넣으세요', target: empty }
    }
    if (empty) return { stage: 1, say: '휴대폰 번호나 이메일을 넣으세요', target: empty }
    if (!has('에 해지됩니다')) {
      return { stage: 2, say: "'이번 결제 주기의 마지막 날'을 고르세요", target: find('해지 시기 선택') }
    }
    return { stage: 2, say: "빨간 단추 '해지 완료하기'를 누르세요", target: finishForm }
  }

  const finish = find('해지 완료')
  if (finish) return { stage: 2, say: "'해지 완료'를 누르세요", target: finish, avoid: find('1개월간 일시정지') }

  const now = find('즉시(근거 필요)')
  if (now) {
    return { stage: 2, say: "'이번 결제 주기의 마지막 날'을 누르세요", target: find('이번 결제 주기의 마지막 날'), avoid: now }
  }

  const useCode = find('로그인 코드 사용하기')
  if (useCode) {
    return {
      stage: 1,
      say: "비밀번호가 안 되면 '로그인 코드 사용하기'를 누르세요",
      note: '숫자를 받아서 들어가요. 비밀번호를 몰라도 돼요',
      target: useCode,
      avoid: find('지금 가입하세요.'),
    }
  }

  const sendCode = find('로그인 코드 받기')
  if (sendCode) {
    if (empty) return { stage: 1, say: '휴대폰 번호나 이메일을 넣으세요', target: empty }
    return { stage: 1, say: "'로그인 코드 받기'를 누르세요", note: '문자나 이메일로 숫자가 와요', target: sendCode }
  }
  if (has('코드를 입력하세요')) {
    if (empty) {
      return { stage: 1, say: '문자나 이메일로 온 숫자를 넣으세요', note: "숫자가 안 오면 '코드 다시 받기'를 누르세요", target: empty }
    }
    return { stage: 1, say: '숫자를 다 넣었으면 잠깐 기다리세요' }
  }
  return null
}

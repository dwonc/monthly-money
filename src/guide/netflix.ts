/**
 * 넷플릭스 해지 안내의 지도. 화면 하나가 노드 하나다.
 *
 * do   넷플릭스에서 할 일을 그림으로 보여 주고 링크를 연다.
 *      링크를 누르는 순간 안내는 after 로 넘어가 있어서, 돌아오면 질문이 기다린다.
 * ask  넷플릭스에서 본 것을 고르게 한다. 몇 단계였는지 기억하지 않아도 된다.
 *
 * 링크는 몇 번을 눌러도 맞는 자리로 간다. 로그인 전이면 로그인 화면이, 뒤면 해지 화면이 열린다.
 * 단추 이름은 넷플릭스 화면에 보이는 글자 그대로 적는다. 근거는 docs/design.md 의 '사실 확인'.
 */
import type { PictureId } from './pictures'
import type { ShotId } from './shots'

export const NODE_IDS = [
  'start',
  'form',
  'formCheck',
  'code',
  'codeCheck',
  'emailAsk',
  'email',
  'emailCheck',
  'reset',
  'resetCheck',
  'confirm',
  'confirmCheck',
  'already',
  'notHere',
  'other',
  'otherCheck',
  'call',
  'callOther',
  'done',
] as const
export type NodeId = (typeof NODE_IDS)[number]
export const isNodeId = (value: unknown): value is NodeId =>
  (NODE_IDS as readonly unknown[]).includes(value)

export const STAGES = ['들어가기', '해지 누르기', '확인하기'] as const
export type Stage = 1 | 2 | 3

export type Choice = { label: string; to: NodeId }
/** 그림 한 장과, 그림 속 번호에 맞춘 설명. 실제 화면을 못 본 곳은 그림 없이 글만 둔다. */
export type Scene = { picture?: PictureId; lines: string[] }

type Base = { title: string; body?: string; note?: string }
/** 누르면 안 되는 것 */
type Avoid = { avoid?: string }
export type AskNode = Base & Avoid & {
  kind: 'ask'
  stage: Stage
  /** 넷플릭스에서 보고 온 화면. 같은 화면인지 눈으로 맞춰 본다 */
  shot?: ShotId
  choices: Choice[]
  /** 아직 못 했거나 그림을 다시 보고 싶을 때 돌아갈 곳 */
  again?: NodeId
}
export type DoNode = Base & Avoid & {
  kind: 'do'
  stage: Stage
  scenes: Scene[]
  open: { label: string; url: string }
  after: NodeId
}
export type CallNode = Base & { kind: 'call'; script: string; choices: Choice[] }
export type DoneNode = Base & { kind: 'done' }
export type GuideNode = AskNode | DoNode | CallNode | DoneNode

export const NETFLIX_PHONE = { label: '00-308-321-0161', href: 'tel:003083210161' } as const

const URLS = {
  cancel: 'https://www.netflix.com/cancelplan',
  account: 'https://www.netflix.com/account',
  reset: 'https://www.netflix.com/loginhelp',
  logout: 'https://www.netflix.com/logout',
} as const

// 누르면 돈이 다시 나가는 단추. 넷플릭스에 가서 만나기 전에 먼저 알린다.
const AVOID_ON_CANCEL = "'1개월간 일시정지'나 '멤버십 재시작'은 누르지 마세요. 다시 돈이 나가요."
const AVOID_ON_LOGIN = "'가입하기'나 '멤버십 재시작'은 누르지 마세요. 돈이 또 나갈 수 있어요."

export const NETFLIX: Record<NodeId, GuideNode> = {
  start: {
    kind: 'ask',
    stage: 1,
    title: '넷플릭스 비밀번호가 기억나세요?',
    body: '몰라도 괜찮아요. 휴대폰 문자로도 할 수 있어요.',
    choices: [
      { label: '네, 기억나요', to: 'form' },
      { label: '아니요, 몰라요', to: 'code' },
    ],
  },

  form: {
    kind: 'do',
    stage: 2,
    title: '빈칸을 채우고 빨간 단추를 누르세요',
    scenes: [
      {
        picture: 'cancelForm',
        lines: [
          '휴대폰 번호나 이메일을 넣으세요',
          '비밀번호를 넣으세요',
          "'이번 결제 주기의 마지막 날'을 고르세요",
          "빨간 단추 '해지 완료하기'를 누르세요",
        ],
      },
    ],
    note: "빈칸이 없고 '해지 완료' 단추가 보이면, 그 단추만 누르면 돼요.",
    avoid: AVOID_ON_CANCEL,
    open: { label: '넷플릭스 해지 화면 열기', url: URLS.cancel },
    after: 'formCheck',
  },
  formCheck: {
    kind: 'ask',
    stage: 3,
    title: '넷플릭스에 뭐라고 나왔나요?',
    choices: [
      { label: '해지 단추를 누르고 끝냈어요', to: 'done' },
      { label: '비밀번호가 틀렸거나 몰라요', to: 'code' },
      { label: '이미 해지됐다고 나와요', to: 'already' },
      { label: '다른 말이 나왔어요', to: 'call' },
    ],
    again: 'form',
  },

  code: {
    kind: 'do',
    stage: 1,
    title: '휴대폰 번호로 들어가요',
    scenes: [
      { picture: 'login', lines: ['휴대폰 번호를 넣으세요', "빨간 단추 '다음'을 누르세요"] },
      { picture: 'code', lines: ['문자로 온 숫자를 넣으세요'] },
    ],
    avoid: AVOID_ON_LOGIN,
    open: { label: '넷플릭스 열기', url: URLS.account },
    after: 'codeCheck',
  },
  codeCheck: {
    kind: 'ask',
    stage: 1,
    title: '넷플릭스에 들어가졌나요?',
    choices: [
      { label: '네, 들어갔어요', to: 'confirm' },
      { label: '문자가 안 왔어요', to: 'emailAsk' },
      { label: '가입하라고 나와요', to: 'notHere' },
      { label: '비밀번호를 넣으래요', to: 'reset' },
      { label: '다른 말이 나왔어요', to: 'call' },
    ],
    again: 'code',
  },

  emailAsk: {
    kind: 'ask',
    stage: 1,
    title: '이메일 주소를 아세요?',
    body: '번호 대신 이메일로 가입했을 수 있어요.',
    choices: [
      { label: '네, 알아요', to: 'email' },
      { label: '아니요, 몰라요', to: 'call' },
    ],
  },
  email: {
    kind: 'do',
    stage: 1,
    title: '이메일로 들어가요',
    scenes: [
      { picture: 'loginEmail', lines: ['이메일 주소를 넣으세요', "빨간 단추 '다음'을 누르세요"] },
      { picture: 'codeEmail', lines: ['이메일로 온 숫자를 넣으세요'] },
    ],
    avoid: AVOID_ON_LOGIN,
    open: { label: '넷플릭스 열기', url: URLS.account },
    after: 'emailCheck',
  },
  emailCheck: {
    kind: 'ask',
    stage: 1,
    title: '이번에는 들어가졌나요?',
    choices: [
      { label: '네, 들어갔어요', to: 'confirm' },
      { label: '비밀번호를 넣으래요', to: 'reset' },
      { label: '아니요, 안 돼요', to: 'call' },
    ],
    again: 'email',
  },

  reset: {
    kind: 'do',
    stage: 1,
    title: '비밀번호를 새로 만들어요',
    scenes: [
      {
        picture: 'reset',
        lines: [
          "'문자 메시지(SMS)'를 고르세요",
          '휴대폰 번호를 넣으세요',
          "빨간 단추 '문자 받기'를 누르세요",
        ],
      },
      {
        picture: 'newPassword',
        lines: ['문자로 온 숫자를 넣으세요', '새 비밀번호를 두 번 똑같이 넣으세요'],
      },
    ],
    note: "이메일로 가입했으면 '이메일 주소'를 고르세요. 새 비밀번호는 여덟 자 이상이에요. 종이에 적어 두세요.",
    open: { label: '비밀번호 바꾸는 화면 열기', url: URLS.reset },
    after: 'resetCheck',
  },
  resetCheck: {
    kind: 'ask',
    stage: 1,
    title: '새 비밀번호를 만들었나요?',
    choices: [
      { label: '네, 만들었어요', to: 'form' },
      { label: '아니요, 안 돼요', to: 'call' },
    ],
    again: 'reset',
  },

  confirm: {
    kind: 'do',
    stage: 2,
    title: "'해지 완료' 단추를 누르세요",
    scenes: [{ picture: 'cancelConfirm', lines: ["'해지 완료'를 누르세요"] }],
    avoid: AVOID_ON_CANCEL,
    open: { label: '넷플릭스 해지 화면 열기', url: URLS.cancel },
    after: 'confirmCheck',
  },
  confirmCheck: {
    kind: 'ask',
    stage: 3,
    title: '넷플릭스에 뭐라고 나왔나요?',
    choices: [
      { label: '해지 단추를 누르고 끝냈어요', to: 'done' },
      { label: '비밀번호를 넣으래요', to: 'reset' },
      { label: '이미 해지됐다고 나와요', to: 'already' },
      { label: '다른 말이 나왔어요', to: 'call' },
    ],
    again: 'confirm',
  },

  // 멤버십이 없는 계정에도 '이미 해지되었습니다'라고 나온다. 돈은 다른 계정에서 나가고 있을 수 있다.
  already: {
    kind: 'ask',
    stage: 1,
    title: '이 화면이면 아직 끝난 게 아니에요',
    body: '카드에서 돈이 나간다면, 다른 번호나 이메일로 가입한 거예요.',
    shot: 'already',
    avoid: "'멤버십 재시작'은 누르지 마세요. 돈이 또 나가요.",
    choices: [
      { label: '방금 제가 해지했어요', to: 'done' },
      { label: '다른 번호나 이메일이 있어요', to: 'other' },
      { label: '없어요, 모르겠어요', to: 'callOther' },
    ],
  },
  notHere: {
    kind: 'ask',
    stage: 1,
    title: '돈은 다른 계정에서 나가고 있을 수 있어요',
    body: '다른 번호나 이메일로 가입했거나, 가족이 이 카드로 가입했을 수 있어요.',
    avoid: AVOID_ON_LOGIN,
    choices: [
      { label: '다른 번호나 이메일이 있어요', to: 'other' },
      { label: '없어요, 모르겠어요', to: 'callOther' },
    ],
  },
  // 들어가 있는 채로는 어느 링크를 눌러도 같은 계정이 열린다. 먼저 나와야 한다.
  other: {
    kind: 'do',
    stage: 1,
    title: '다른 번호나 이메일로 들어가요',
    scenes: [
      { lines: ["'로그아웃'이 보이면 누르세요", "오른쪽 위 빨간 단추 '로그인'을 누르세요"] },
      { picture: 'login', lines: ['다른 휴대폰 번호나 이메일을 넣으세요', "빨간 단추 '다음'을 누르세요"] },
      { lines: ['문자나 이메일로 온 숫자를 넣으세요'] },
    ],
    avoid: AVOID_ON_LOGIN,
    open: { label: '넷플릭스에서 나오기', url: URLS.logout },
    after: 'otherCheck',
  },
  otherCheck: {
    kind: 'ask',
    stage: 1,
    title: '이번에는 들어가졌나요?',
    choices: [
      { label: '네, 들어갔어요', to: 'confirm' },
      { label: '비밀번호를 넣으래요', to: 'reset' },
      { label: '아니요, 안 돼요', to: 'callOther' },
    ],
    again: 'other',
  },

  call: {
    kind: 'call',
    title: '전화로 물어봐요',
    body: '넷플릭스 공식 무료 전화예요. 이렇게 말하세요.',
    script: '넷플릭스를 해지하고 싶은데 잘 안 돼요. 도와주세요.',
    note: '비밀번호는 누가 물어봐도 알려 주지 마세요.',
    choices: [
      { label: '전화로 해지했어요', to: 'done' },
      { label: '이제 들어갈 수 있어요', to: 'form' },
      { label: '처음부터 다시 할래요', to: 'start' },
    ],
  },

  callOther: {
    kind: 'call',
    title: '전화로 찾아 달라고 해요',
    body: '넷플릭스 공식 무료 전화예요. 이렇게 말하세요.',
    script: '제 카드로 넷플릭스 돈이 나가는데 제 계정엔 없대요. 찾아서 끊어 주세요.',
    note: '넷플릭스 화면에 다른 회사 이름이 나왔으면 그 회사에 전화하세요. 비밀번호는 누가 물어봐도 알려 주지 마세요.',
    choices: [
      { label: '전화로 해지했어요', to: 'done' },
      { label: '다른 번호나 이메일을 알아냈어요', to: 'other' },
      { label: '처음부터 다시 할래요', to: 'start' },
    ],
  },

  done: {
    kind: 'done',
    title: '넷플릭스를 끊었어요',
    body: '이미 낸 돈만큼은 볼 수 있어요. 그다음부터는 돈이 안 나가요.',
    note: '다음 달에도 넷플릭스 돈이 나가면 이 번호로 전화하세요.',
  },
}

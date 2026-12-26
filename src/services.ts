import type { ShotId } from './guide/shots'

/** 고르는 화면에 나오는 서비스와, 어디서 끊는지. 메뉴 이름의 근거를 source 에 적는다. */
export const PICKABLE = [
  'netflix',
  'youtube',
  'coupang',
  'naver',
  'tving',
  'wavve',
  'disney',
  'unknown',
] as const
/** 고르지 않아도 목록 끝에 늘 나온다. 갤럭시는 이미 로그인돼 있어 가장 확실하게 찾을 수 있다. */
export const ALWAYS = 'play' as const

export type ServiceId = (typeof PICKABLE)[number] | typeof ALWAYS

export type Service = {
  name: string
  /** 이름만으로 못 알아볼 때 떠올리게 하는 말 */
  cue: string
} & (
  | { kind: 'guide' }
  | { kind: 'link'; path: string[]; tip?: string; avoid?: string; shot?: ShotId; open: { label: string; url: string }; source: string }
  | { kind: 'script'; body: string; script: string; note: string }
)

export const SERVICES: Record<ServiceId, Service> = {
  netflix: { name: '넷플릭스', cue: '영화와 드라마', kind: 'guide' },
  youtube: {
    name: '유튜브 프리미엄',
    cue: '광고 없는 유튜브',
    kind: 'link',
    path: ['취소할 멤버십', '그대로 취소', '취소'],
    tip: '가족 멤버십이면 가족 대표만 끊을 수 있어요.',
    open: { label: '유튜브 멤버십 열기', url: 'https://www.youtube.com/paid_memberships' },
    source: 'https://support.google.com/youtube/answer/6308278?hl=ko',
  },
  coupang: {
    name: '쿠팡 와우',
    cue: '쿠팡 무료 배송',
    kind: 'link',
    path: ['맨 아래 사람 그림', '오른쪽 위 톱니 그림', '와우 멤버십', '맨 아래 해지하기', '해지 신청 완료하기'],
    avoid: "'멤버십 혜택 유지하기'는 누르지 마세요. 돈이 계속 나가요.",
    shot: 'coupang',
    open: { label: '쿠팡 열기', url: 'https://www.coupang.com/' },
    source: '쿠팡 앱 실제 화면(갤럭시, 2026-12-24). 마지막 단추를 누른 뒤는 보지 못함',
  },
  naver: {
    name: '네이버 멤버십',
    cue: '예전 네이버플러스',
    kind: 'link',
    path: ['해지하기'],
    tip: "중간에 말리는 화면이 나와도 끝까지 '해지'를 누르세요.",
    open: { label: '네이버 멤버십 열기', url: 'https://nid.naver.com/membership/my' },
    source: 'https://www.mt.co.kr/living/2025/12/12/2025121211154258298',
  },
  tving: {
    name: '티빙',
    cue: '방송 다시보기, 야구',
    kind: 'link',
    path: ['MY', '나의 이용권', '자동결제 해지'],
    open: { label: '티빙 열기', url: 'https://www.tving.com/' },
    source: '공식 문서를 찾지 못함. 실제 화면 확인 필요(docs/device-check.md)',
  },
  wavve: {
    name: '웨이브',
    cue: '방송 다시보기',
    kind: 'link',
    path: ['이용권내역', '해지'],
    // 로그인 전에도 '이용권 결제 내역이 없어요'라고 나와서, 안 쓰는 줄 알고 그냥 나올 수 있다.
    tip: "'내역이 없어요'라고 나오면 먼저 로그인하세요.",
    open: { label: '웨이브 이용권 열기', url: 'https://m.wavve.com/my/subscription_ticket' },
    source: "로그인 전 화면에서 '이용권내역'까지 확인. 해지 단추는 실제 화면 확인 필요",
  },
  disney: {
    name: '디즈니+',
    cue: '디즈니, 마블 영화',
    kind: 'link',
    path: ['프로필', '계정', '디즈니+ 멤버십', '멤버십 취소'],
    open: { label: '디즈니+ 계정 열기', url: 'https://www.disneyplus.com/account' },
    source: 'https://help.disneyplus.com/ko/article/disneyplus-ko-kr-cancel',
  },
  unknown: {
    name: '잘 모르겠어요',
    cue: '여기 없는 것도',
    kind: 'script',
    body: '카드 뒷면에 적힌 번호로 전화해서 이렇게 말하세요.',
    script: '제 카드에서 매달 자동으로 나가는 돈이 뭐가 있는지, 끊으려면 어디로 전화하는지 알려 주세요.',
    note: '들은 이름을 종이에 적어 두세요.',
  },
  play: {
    name: '휴대폰 앱에서 결제한 것',
    cue: '구글이 목록으로 보여 줘요',
    kind: 'link',
    path: ['안 쓰는 것', '정기 결제 취소'],
    open: { label: '구글 결제 목록 열기', url: 'https://play.google.com/store/account/subscriptions' },
    source: 'https://support.google.com/googleplay/answer/7018481?hl=ko',
  },
}

export const isServiceId = (value: unknown): value is ServiceId =>
  typeof value === 'string' && Object.hasOwn(SERVICES, value)

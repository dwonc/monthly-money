/**
 * 카톡으로 받은 링크는 카톡 안의 창에서 열린다. 그 창을 닫으면 하던 화면이 사라져서
 * 휴대폰의 기본 인터넷 창으로 옮긴다. 공식 문서가 없는 방법이라, 안 옮겨져도 그대로 쓸 수 있게 둔다.
 */
export const isKakaoInApp = (userAgent: string): boolean => /KAKAOTALK/i.test(userAgent)

export const externalBrowserUrl = (href: string): string =>
  `kakaotalk://web/openExternal?url=${encodeURIComponent(href)}`

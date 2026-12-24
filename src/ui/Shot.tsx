import { SHOTS, type ShotId } from '../guide/shots'

/** 실제 화면 그림 위에, 누르면 안 되는 단추를 ✕ 로 짚는다. 노란색은 '누르세요'라는 뜻이라 여기에 쓰지 않는다. */
export function Shot({ id }: { id: ShotId }) {
  const { src, width, height, alt, avoid } = SHOTS[id]
  const place = Object.fromEntries(Object.entries(avoid).map(([side, value]) => [side, `${value}%`]))
  return (
    <div className="shot">
      <img src={src} width={width} height={height} alt={alt} />
      <span className="shot__avoid" style={place} />
    </div>
  )
}

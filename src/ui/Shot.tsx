import { SHOTS, type ShotId } from '../guide/shots'

/** 누르면 안 되는 단추는 ✕ 로 짚는다. 노란색은 '누르세요'라는 뜻이라 여기에 쓰지 않는다. */
export function Shot({ id }: { id: ShotId }) {
  return (
    <div className="shot">
      {SHOTS[id].map(({ avoid, ...image }) => (
        <div key={image.src} className={avoid ? 'shot__piece shot__piece--avoid' : 'shot__piece'}>
          <img {...image} />
        </div>
      ))}
    </div>
  )
}

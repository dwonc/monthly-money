import { SHOTS, type Piece, type ShotId } from '../guide/shots'

/** 누를 곳은 노란 동그라미로, 누르면 안 되는 단추는 ✕ 로 짚는다. */
export function Shot({ id }: { id: ShotId }) {
  const pieces: Piece[] = SHOTS[id]
  return (
    <div className="shot">
      {pieces.map(({ avoid, mark, ...image }) => (
        <div key={image.src} className={avoid ? 'shot__piece shot__piece--avoid' : 'shot__piece'}>
          <img {...image} />
          {mark && <span className="shot__mark" style={{ left: `${mark.left}%`, top: `${mark.top}%` }} />}
        </div>
      ))}
    </div>
  )
}

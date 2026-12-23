import { PICTURES, type Part, type PictureId } from '../guide/pictures'

/** first 는 이 장면의 첫 번호. 장면이 여러 개면 번호가 이어진다. */
export function Picture({ id, first }: { id: PictureId; first: number }) {
  const { alt, tone, parts }: { alt: string; tone: string; parts: Part[] } = PICTURES[id]
  return (
    <div className={`picture picture--${tone}`} role="img" aria-label={alt}>
      {parts.map((part, index) => (
        <div
          key={index}
          className={[
            'part',
            `part--${part.kind}`,
            part.mark && 'part--mark',
            part.avoid && 'part--avoid',
            part.on && 'part--on',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {part.mark && <span className="part__number">{first + part.mark - 1}</span>}
          {part.kind === 'digits' ? (
            [...part.text].map((digit) => (
              <span key={digit} className="part__digit">
                {digit}
              </span>
            ))
          ) : (
            <span className="part__text">{part.text}</span>
          )}
        </div>
      ))}
    </div>
  )
}

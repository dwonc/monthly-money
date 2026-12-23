/**
 * 바깥 화면은 새 창으로 열고, 이 안내는 그 순간 다음 질문(next)으로 옮겨 둔다.
 * 돌아오면 "어떻게 됐는지"를 묻는 화면이 기다린다.
 */
export function OpenLink({ url, label, next }: { url: string; label: string; next: string }) {
  return (
    <a
      className="button button--main"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        location.hash = next
      }}
    >
      {label}
    </a>
  )
}

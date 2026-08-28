export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null

  return (
    <div className="pagination">
      <button
        type="button"
        className="btn-secondary"
        disabled={meta.current_page <= 1}
        onClick={() => onPageChange(meta.current_page - 1)}
      >
        ← Précédent
      </button>
      <span className="muted small">
        Page {meta.current_page} / {meta.last_page} ({meta.total} résultats)
      </span>
      <button
        type="button"
        className="btn-secondary"
        disabled={meta.current_page >= meta.last_page}
        onClick={() => onPageChange(meta.current_page + 1)}
      >
        Suivant →
      </button>
    </div>
  )
}

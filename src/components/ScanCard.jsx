import { STATUS_LABELS } from '../utils/referralStatus'

export default function ScanCard({ scan, showTaxi = false }) {
  return (
    <div className="item-card">
      <div className="item-card-row">
        <span className="item-card-title">{scan.phone}</span>
        <span className={`status-badge status-${scan.status}`}>
          {STATUS_LABELS[scan.status] ?? scan.status}
        </span>
      </div>
      {showTaxi && <div className="item-card-sub">{scan.taxi?.name ?? '—'}</div>}
      <div className="item-card-row">
        <span className="muted">Scanné</span>
        <span>{new Date(scan.scanned_at).toLocaleString('fr-FR')}</span>
      </div>
      <div className="item-card-row">
        <span className="muted">Confirmé</span>
        <span>{scan.confirmed_at ? new Date(scan.confirmed_at).toLocaleString('fr-FR') : '—'}</span>
      </div>
    </div>
  )
}

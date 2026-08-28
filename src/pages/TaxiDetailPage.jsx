import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { QRCodeCanvas } from 'qrcode.react'
import api from '../api/client'
import { scanLink } from '../utils/referral'
import { STATUS_LABELS } from '../utils/referralStatus'
import ScanCard from '../components/ScanCard'
import useIsMobile from '../hooks/useIsMobile'

export default function TaxiDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [taxi, setTaxi] = useState(null)
  const [loading, setLoading] = useState(true)
  const qrRef = useRef(null)
  const isMobile = useIsMobile()

  useEffect(() => {
    api
      .get(`/taxis/${id}`)
      .then((res) => setTaxi(res.data.data))
      .finally(() => setLoading(false))
  }, [id])

  function downloadQr() {
    const canvas = qrRef.current?.querySelector('canvas')
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `qr-taxi-${taxi.referral_code}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  async function handleDelete() {
    if (!confirm(`Supprimer le taxi ${taxi.name} ?`)) return
    await api.delete(`/taxis/${id}`)
    navigate('/taxis')
  }

  if (loading) return <p>Chargement...</p>
  if (!taxi) return <p>Taxi introuvable.</p>

  const scans = taxi.referral_scans ?? []

  return (
    <div>
      <Link to="/taxis" className="btn-link">
        ← Retour aux taxis
      </Link>

      <div className="detail-header">
        <div>
          <h1>{taxi.name}</h1>
          <p className="muted">{taxi.phone}</p>
        </div>
        <button className="btn-danger" onClick={handleDelete}>
          Supprimer
        </button>
      </div>

      <div className="detail-grid">
        <div className="card">
          <h3>QR Code de parrainage</h3>
          <div ref={qrRef}>
            <QRCodeCanvas value={scanLink(taxi.referral_code)} size={200} />
          </div>
          <p className="muted small">Code : <code>{taxi.referral_code}</code></p>
          <button className="btn-secondary" onClick={downloadQr}>
            Télécharger le QR
          </button>
        </div>

        <div className="card stats-card">
          <h3>Statistiques</h3>
          <div className="stat-row warn">
            <span>Parrainages rejetés</span>
            <strong>{taxi.rejected_referrals_count}</strong>
          </div>
          <div className="stat-row">
            <span>En attente</span>
            <strong>{taxi.pending_referrals_count}</strong>
          </div>
          <div className="stat-row">
            <span>Bonus total</span>
            <strong>{taxi.bonus_points}</strong>
          </div>
        </div>
      </div>

      <h3 className="section-title">Historique des scans</h3>
      {scans.length === 0 ? (
        <p className="empty-cell">Aucun scan pour le moment.</p>
      ) : isMobile ? (
        <div className="card-list">
          {scans.map((scan) => (
            <ScanCard key={scan.id} scan={scan} />
          ))}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Téléphone</th>
                <th>Statut</th>
                <th>Scanné le</th>
                <th>Confirmé le</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((scan) => (
                <tr key={scan.id}>
                  <td>{scan.phone}</td>
                  <td>
                    <span className={`status-badge status-${scan.status}`}>
                      {STATUS_LABELS[scan.status] ?? scan.status}
                    </span>
                  </td>
                  <td>{new Date(scan.scanned_at).toLocaleString('fr-FR')}</td>
                  <td>{scan.confirmed_at ? new Date(scan.confirmed_at).toLocaleString('fr-FR') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import api from '../api/client'
import TaxiFormModal from '../components/TaxiFormModal'
import Pagination from '../components/Pagination'
import { scanLink } from '../utils/referral'
import useIsMobile from '../hooks/useIsMobile'
import useDebouncedValue from '../hooks/useDebouncedValue'

export default function TaxisPage() {
  const [taxis, setTaxis] = useState([])
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const isMobile = useIsMobile()

  function loadTaxis() {
    setLoading(true)
    api
      .get('/taxis', { params: { page, search: debouncedSearch || undefined } })
      .then((res) => {
        setTaxis(res.data.data)
        setMeta(res.data.meta)
      })
      .finally(() => setLoading(false))
  }

  useEffect(loadTaxis, [page, debouncedSearch])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  async function handleCreate(payload) {
    await api.post('/taxis', payload)
    loadTaxis()
  }

  return (
    <div>
      <div className="page-header">
        <h1>Taxis</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Ajouter un taxi
        </button>
      </div>

      <input
        type="search"
        className="search-input"
        placeholder="Rechercher par nom ou téléphone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '1.25rem' }}
      />

      {loading ? (
        <p>Chargement...</p>
      ) : taxis.length === 0 ? (
        <p className="empty-cell">Aucun taxi trouvé.</p>
      ) : isMobile ? (
        <div className="card-list">
          {taxis.map((taxi) => (
            <div className="item-card" key={taxi.id}>
              <div className="item-card-top">
                <div className="item-card-avatar">
                  <QRCodeSVG value={scanLink(taxi.referral_code)} size={44} />
                </div>
                <div>
                  <div className="item-card-title">{taxi.name}</div>
                  <div className="item-card-sub">{taxi.phone}</div>
                </div>
              </div>
              <div className="item-card-code">
                <code>{taxi.referral_code}</code>
              </div>
              <div className="item-card-stats">
                <div className="item-card-stat warn">
                  <strong>{taxi.rejected_referrals_count}</strong>
                  <span>Rejetés</span>
                </div>
                <div className="item-card-stat">
                  <strong>{taxi.pending_referrals_count}</strong>
                  <span>En attente</span>
                </div>
                <div className="item-card-stat">
                  <strong>{taxi.bonus_points}</strong>
                  <span>Bonus</span>
                </div>
              </div>
              <div className="item-card-footer">
                <Link to={`/taxis/${taxi.id}`} className="btn-secondary">
                  Voir détail →
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>QR</th>
                <th>Nom</th>
                <th>Téléphone</th>
                <th>Code</th>
                <th>Rejetés</th>
                <th>En attente</th>
                <th>Bonus</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {taxis.map((taxi) => (
                <tr key={taxi.id}>
                  <td>
                    <QRCodeSVG value={scanLink(taxi.referral_code)} size={48} />
                  </td>
                  <td>{taxi.name}</td>
                  <td>{taxi.phone}</td>
                  <td>
                    <code>{taxi.referral_code}</code>
                  </td>
                  <td>
                    <span className={`badge ${taxi.rejected_referrals_count > 0 ? 'badge-danger' : ''}`}>
                      {taxi.rejected_referrals_count}
                    </span>
                  </td>
                  <td>{taxi.pending_referrals_count}</td>
                  <td>
                    <span className="badge">{taxi.bonus_points}</span>
                  </td>
                  <td>
                    <Link to={`/taxis/${taxi.id}`} className="btn-link">
                      Voir détail →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />

      {showModal && (
        <TaxiFormModal onClose={() => setShowModal(false)} onSubmit={handleCreate} />
      )}
    </div>
  )
}

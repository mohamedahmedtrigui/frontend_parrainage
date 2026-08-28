import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api/client'
import ScanCard from '../components/ScanCard'
import Pagination from '../components/Pagination'
import { STATUS_LABELS } from '../utils/referralStatus'
import useIsMobile from '../hooks/useIsMobile'
import useDebouncedValue from '../hooks/useDebouncedValue'

export default function ReferralScansPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const statusFilter = searchParams.get('status') ?? ''

  const [scans, setScans] = useState([])
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [taxis, setTaxis] = useState([])
  const [taxiFilter, setTaxiFilter] = useState('')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search)
  const [loading, setLoading] = useState(true)
  const isMobile = useIsMobile()

  useEffect(() => {
    api.get('/taxis', { params: { per_page: 100 } }).then((res) => setTaxis(res.data.data))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { page }
    if (taxiFilter) params.taxi_id = taxiFilter
    if (statusFilter) params.status = statusFilter
    if (debouncedSearch) params.search = debouncedSearch

    api
      .get('/referral-scans', { params })
      .then((res) => {
        setScans(res.data.data)
        setMeta(res.data.meta)
      })
      .finally(() => setLoading(false))
  }, [page, taxiFilter, statusFilter, debouncedSearch])

  useEffect(() => {
    setPage(1)
  }, [taxiFilter, statusFilter, debouncedSearch])

  function handleStatusChange(value) {
    setSearchParams(value ? { status: value } : {})
  }

  return (
    <div>
      <div className="page-header">
        <h1>Parrainages</h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <select value={taxiFilter} onChange={(e) => setTaxiFilter(e.target.value)}>
            <option value="">Tous les taxis</option>
            {taxis.map((taxi) => (
              <option key={taxi.id} value={taxi.id}>
                {taxi.name}
              </option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => handleStatusChange(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="confirmed">Confirmé</option>
            <option value="rejected">Rejeté</option>
          </select>
        </div>
      </div>

      <input
        type="search"
        className="search-input"
        placeholder="Rechercher par téléphone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '1.25rem' }}
      />

      {loading ? (
        <p>Chargement...</p>
      ) : scans.length === 0 ? (
        <p className="empty-cell">Aucun parrainage trouvé.</p>
      ) : isMobile ? (
        <div className="card-list">
          {scans.map((scan) => (
            <ScanCard key={scan.id} scan={scan} showTaxi />
          ))}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Téléphone</th>
                <th>Taxi</th>
                <th>Statut</th>
                <th>Scanné le</th>
                <th>Confirmé le</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((scan) => (
                <tr key={scan.id}>
                  <td>{scan.phone}</td>
                  <td>{scan.taxi?.name ?? '—'}</td>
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

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  )
}

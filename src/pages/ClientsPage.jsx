import { useEffect, useState } from 'react'
import api from '../api/client'
import Pagination from '../components/Pagination'
import useIsMobile from '../hooks/useIsMobile'
import useDebouncedValue from '../hooks/useDebouncedValue'

export default function ClientsPage() {
  const [clients, setClients] = useState([])
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search)
  const [loading, setLoading] = useState(true)
  const isMobile = useIsMobile()

  useEffect(() => {
    setLoading(true)
    api
      .get('/clients', { params: { page, search: debouncedSearch || undefined } })
      .then((res) => {
        setClients(res.data.data)
        setMeta(res.data.meta)
      })
      .finally(() => setLoading(false))
  }, [page, debouncedSearch])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  return (
    <div>
      <div className="page-header">
        <h1>Clients</h1>
      </div>
      <p className="muted" style={{ marginTop: '-0.5rem', marginBottom: '1rem' }}>
        Comptes synchronisés depuis Miral Drive.
      </p>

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
      ) : clients.length === 0 ? (
        <p className="empty-cell">Aucun client trouvé.</p>
      ) : isMobile ? (
        <div className="card-list">
          {clients.map((client) => (
            <div className="item-card" key={client.id}>
              <div className="item-card-row">
                <span className="item-card-title">{client.name}</span>
                <span className="muted">{new Date(client.created_at).toLocaleDateString('fr-FR')}</span>
              </div>
              <div className="item-card-sub">{client.phone}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Téléphone</th>
                <th>Compte créé le</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id}>
                  <td>{client.name}</td>
                  <td>{client.phone}</td>
                  <td>{new Date(client.created_at).toLocaleDateString('fr-FR')}</td>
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

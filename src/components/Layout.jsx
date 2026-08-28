import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import logo from '../images/miraldrive.png'

const SCAN_SUBITEMS = [
  { label: 'Tous', status: '', key: 'total' },
  { label: 'En attente', status: 'pending', key: 'pending' },
  { label: 'Confirmés', status: 'confirmed', key: 'confirmed' },
  { label: 'Rejetés', status: 'rejected', key: 'rejected' },
]

export default function Layout() {
  const { admin, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const isOnScans = location.pathname === '/parrainages'
  const [scansOpen, setScansOpen] = useState(isOnScans)
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    api.get('/referral-scans/summary').then((res) => setSummary(res.data))
  }, [location.pathname])

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  const activeStatus = isOnScans ? new URLSearchParams(location.search).get('status') ?? '' : null

  return (
    <div className="app-shell">
      <button
        className="menu-toggle"
        aria-label="Ouvrir le menu"
        onClick={() => setMenuOpen((open) => !open)}
      >
        ☰
      </button>

      <div className={`sidebar-backdrop ${menuOpen ? 'open' : ''}`} onClick={closeMenu} />

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand-card">
          <img src={logo} alt="Miral Drive" />
          <span>Parrainage</span>
        </div>
        <nav>
          <NavLink to="/taxis" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenu}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 17h14M5 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm14 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM3 17V9.5a1 1 0 0 1 .3-.7l2.7-2.7a2 2 0 0 1 1.4-.6h9.2a2 2 0 0 1 1.4.6l2.7 2.7a1 1 0 0 1 .3.7V17" />
            </svg>
            Taxis
          </NavLink>

          <button
            type="button"
            className={`nav-group-toggle ${isOnScans ? 'active' : ''}`}
            onClick={() => setScansOpen((open) => !open)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="m8.6 10.5 6.8-3.8M8.6 13.5l6.8 3.8" />
            </svg>
            Parrainages
            <svg
              className={`chevron ${scansOpen ? 'open' : ''}`}
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {scansOpen && (
            <div className="nav-subitems">
              {SCAN_SUBITEMS.map((item) => (
                <NavLink
                  key={item.key}
                  to={item.status ? `/parrainages?status=${item.status}` : '/parrainages'}
                  className={isOnScans && activeStatus === item.status ? 'active' : ''}
                  onClick={closeMenu}
                >
                  <span>{item.label}</span>
                  <span className="count-pill">{summary ? summary[item.key] : '·'}</span>
                </NavLink>
              ))}
            </div>
          )}

          <NavLink to="/clients" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenu}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Clients
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="admin-name">{admin?.name}</div>
          <button className="btn-link" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

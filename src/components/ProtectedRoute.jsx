import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import logo from '../images/miraldrive.png'

export default function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth()

  if (loading) {
    return (
      <div className="page-loading">
        <div className="brand-loading">
          <img src={logo} alt="Miral Drive" />
          <span>Chargement...</span>
        </div>
      </div>
    )
  }

  if (!admin) {
    return <Navigate to="/login" replace />
  }

  return children
}

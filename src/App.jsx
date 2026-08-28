import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import ScanPage from './pages/ScanPage'
import TaxisPage from './pages/TaxisPage'
import TaxiDetailPage from './pages/TaxiDetailPage'
import ReferralScansPage from './pages/ReferralScansPage'
import ClientsPage from './pages/ClientsPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/scan/:code" element={<ScanPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/taxis" element={<TaxisPage />} />
            <Route path="/taxis/:id" element={<TaxiDetailPage />} />
            <Route path="/parrainages" element={<ReferralScansPage />} />
            <Route path="/clients" element={<ClientsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/taxis" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

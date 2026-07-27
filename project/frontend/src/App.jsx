import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PendingApprovalPage from './pages/PendingApprovalPage'
import ServiceDetailPage from './pages/ServiceDetailPage'

import ClientDashboard from './pages/ClientDashboard'
import ProviderProfilePage from './pages/ProviderProfilePage'
import ProviderDashboard from './pages/ProviderDashboard'
import AdminDashboard from './pages/AdminDashboard'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Pages publiques */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Profil Prestataire */}
          <Route path="/provider/:id" element={<ProviderProfilePage />} />
          <Route path="/providers/:id" element={<ProviderProfilePage />} />

          {/* Détail d'un service */}
          <Route path="/services/:id" element={<ServiceDetailPage />} />

          {/* Espace Client */}
          <Route path="/client/dashboard" element={<ClientDashboard />} />

          {/* Espace Prestataire */}
          <Route path="/provider/dashboard" element={<ProviderDashboard />} />

          {/* Prestataire en attente de validation */}
          <Route path="/provider/pending-approval" element={<PendingApprovalPage />} />

          {/* Espace Administrateur */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />

          {/* Les autres routes seront ajoutées module par module */}
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App

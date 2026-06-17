import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAuth } from './store/authStore'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SalesListPage from './pages/SalesListPage'
import SaleDetailPage from './pages/SaleDetailPage'
import CreateSalePage from './pages/CreateSalePage'
import AnalyticsPage from './pages/AnalyticsPage'

export default function App() {
  const { user, loading, login, register, logout } = useAuth()

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={logout} />
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={login} />} />
        <Route path="/register" element={<RegisterPage onRegister={register} />} />
        <Route path="/" element={<SalesListPage user={user} />} />
        <Route path="/sales/:id" element={<SaleDetailPage user={user} />} />
        <Route
          path="/create"
          element={
            <ProtectedRoute user={user} loading={loading}>
              <CreateSalePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute user={user} loading={loading}>
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

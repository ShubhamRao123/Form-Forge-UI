import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { useTranslation } from '../context/i18n-context'

export function ProtectedRoute() {
  const { token, loading } = useAuth()
  const { t } = useTranslation()
  if (loading) {
    return <div className="screen-loader"><span className="spinner" /> {t('loadingWorkspace')}</div>
  }
  if (!token) return <Navigate to="/signin" replace />
  return <Outlet />
}
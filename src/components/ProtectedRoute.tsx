import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { useTranslation } from '../context/i18n-context'

export function ProtectedRoute() {
  const { token, loading } = useAuth()
  const { t } = useTranslation()
  if (loading) {
    return <div className="flex min-h-screen items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('loadingWorkspace')}</div>
  }
  if (!token) return <Navigate to="/signin" replace />
  return <Outlet />
}
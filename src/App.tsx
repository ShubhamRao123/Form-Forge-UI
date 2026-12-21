import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AppShell } from './components/AppShell'
import { ProtectedRoute } from './components/ProtectedRoute'
import { FolderPage } from './pages/FolderPage'
import { FormDetailPage } from './pages/FormDetailPage'
import { ProfilePage } from './pages/ProfilePage'
import { SignInPage } from './pages/SignInPage'
import { SignUpPage } from './pages/SignUpPage'
import { WorkspacePage } from './pages/WorkspacePage'
import { ResponsesPage } from './pages/ResponsesPage'
import { PublicFormPage } from './pages/PublicFormPage'
import { CollaborationsPage } from './pages/CollaborationsPage'
import { CollaboratorWorkspacePage } from './pages/CollaboratorWorkspacePage'
import { I18nProvider } from './context/I18nProvider'
import { useTranslation } from './context/i18n-context'

const FormResponsesPage = lazy(() =>
  import('./pages/FormResponsesPage').then(({ FormResponsesPage: Page }) => ({ default: Page })),
)

function ResponsesRoute() {
  const { t } = useTranslation()
  return (
    <Suspense fallback={<div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('responses')}</div>}>
      <FormResponsesPage />
    </Suspense>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <I18nProvider>
        <Routes>
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/f/:shareToken" element={<PublicFormPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route index element={<WorkspacePage />} />
              <Route path="folders/:folderId" element={<FolderPage />} />
              <Route path="forms/:formId" element={<FormDetailPage />} />
              <Route path="forms/:formId/responses" element={<ResponsesRoute />} />
              <Route path="responses/:formId?" element={<ResponsesPage />} />
              <Route path="collaborations" element={<CollaborationsPage />} />
              <Route path="collaborations/:userId" element={<CollaboratorWorkspacePage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </I18nProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App

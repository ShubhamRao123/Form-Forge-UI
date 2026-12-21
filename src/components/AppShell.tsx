import { FilePlus2, FolderClosed, LayoutDashboard, MessageSquareText, PanelLeftClose, PanelLeftOpen, UserRound } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/auth-context'
import { useTranslation } from '../context/i18n-context'
import { BrandMark } from './BrandMark'
import { CreateFormModal } from './CreateFormModal'

export function AppShell() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    window.localStorage.getItem('formforge.sidebarCollapsed') === 'true',
  )
  const location = useLocation()
  const navigate = useNavigate()
  const initials = user?.name
    ?.split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U'

  return (
    <div className={`app-layout${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
      <aside className="sidebar">
        <button
          type="button"
          className="sidebar-toggle"
          aria-label={sidebarCollapsed ? t('expandSidebar') : t('collapseSidebar')}
          title={sidebarCollapsed ? t('expandSidebar') : t('collapseSidebar')}
          onClick={() => {
            setSidebarCollapsed((collapsed) => {
              const next = !collapsed
              window.localStorage.setItem('formforge.sidebarCollapsed', String(next))
              return next
            })
          }}
        >
          {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <NavLink to="/" className="sidebar-brand"><BrandMark /></NavLink>
        <div className="sidebar-caption">{t('workspace')}</div>
        <nav className="sidebar-nav" aria-label={t('workspace')}>
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={18} /> {t('overview')}
          </NavLink>
          <button type="button" className="nav-link" onClick={() => {
            if (location.pathname === '/') {
              document.getElementById('folders-section')?.scrollIntoView({ behavior: 'smooth' })
            } else {
              navigate('/')
              window.setTimeout(() => document.getElementById('folders-section')?.scrollIntoView({ behavior: 'smooth' }), 0)
            }
          }}>
            <FolderClosed size={18} /> {t('myFolders')}
          </button>
          <NavLink to="/responses" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <MessageSquareText size={18} /> {t('responses')}
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-dot" />
            <span>{t('sidebarNote')}</span>
          </div>
          <NavLink to="/profile" className={({ isActive }) => `sidebar-profile${isActive ? ' active' : ''}`}>
            <span className="avatar">{initials}</span>
            <span className="sidebar-user">
              <strong>{user?.name || t('profile')}</strong>
              <small>{t('personalWorkspace')}</small>
            </span>
            <UserRound size={17} className="profile-link-icon" />
          </NavLink>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb"><span>{t('workspace')}</span><span className="breadcrumb-separator">/</span><strong>{location.pathname.startsWith('/profile') ? t('profile') : location.pathname.startsWith('/folders') ? t('folder') : location.pathname.startsWith('/forms') ? t('form') : location.pathname.startsWith('/responses') ? t('responses') : t('overview')}</strong></div>
          <button className="button button-primary topbar-create" onClick={() => setFormModalOpen(true)}>
            <FilePlus2 size={17} /> <span>{t('newForm')}</span>
          </button>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
      {formModalOpen && (
        <CreateFormModal
          folderId={location.pathname.startsWith('/folders/') ? location.pathname.split('/')[2] : undefined}
          onClose={() => setFormModalOpen(false)}
          onCreated={(form) => {
            setFormModalOpen(false)
            navigate(`/forms/${form.formID}`)
          }}
        />
      )}
    </div>
  )
}
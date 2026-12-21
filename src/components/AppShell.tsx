import { FilePlus2, FolderClosed, LayoutDashboard, MessageSquareText, PanelLeftClose, PanelLeftOpen, UserRound, UsersRound } from 'lucide-react'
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
    <div className="flex min-h-screen">
      <aside className={`fixed inset-y-0 left-0 z-[4] flex flex-col border-r border-line bg-[#fbfcfa] pb-[17px] pt-[29px] transition-[width,padding] duration-[180ms] dark:border-line dark:bg-[#191f1c] max-[800px]:w-[70px] max-[800px]:items-center max-[800px]:px-[10px] max-[620px]:inset-x-0 max-[620px]:bottom-0 max-[620px]:top-auto max-[620px]:z-[8] max-[620px]:h-[61px] max-[620px]:w-full max-[620px]:flex-row max-[620px]:justify-center max-[620px]:border-r-0 max-[620px]:border-t max-[620px]:bg-[rgba(251,252,250,0.96)] max-[620px]:p-[6px_10px] max-[620px]:backdrop-blur-xl dark:max-[620px]:bg-[rgba(25,31,28,0.97)] ${sidebarCollapsed ? 'w-[76px] items-center px-[10px]' : 'w-[248px] px-[18px]'}`}>
        <button
          type="button"
          className={`absolute right-[14px] top-[18px] grid size-[34px] place-items-center rounded-lg border border-line bg-paper text-[#78827d] shadow-[0_4px_12px_rgba(34,52,45,0.06)] max-[800px]:hidden ${sidebarCollapsed ? 'right-[21px]' : ''}`}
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
        <NavLink to="/" className={`mb-[55px] mt-[45px] flex h-[34px] items-center max-[800px]:mb-[44px] max-[800px]:ml-0 max-[800px]:mt-0 max-[620px]:hidden ${sidebarCollapsed ? 'ml-0 w-11 justify-center' : 'ml-2'}`}><BrandMark compact={sidebarCollapsed} /></NavLink>
        <div className={`mb-3 px-[10px] text-[11px] font-bold tracking-[1.15px] text-[#9aa39f] max-[800px]:hidden ${sidebarCollapsed ? 'hidden' : ''}`}>{t('workspace')}</div>
        <nav className={`grid gap-1 max-[800px]:w-full max-[800px]:justify-items-center max-[620px]:flex max-[620px]:w-[min(250px,100%)] max-[620px]:justify-around ${sidebarCollapsed ? 'justify-items-center' : ''}`} aria-label={t('workspace')}>
          <NavLink to="/" end className={({ isActive }) => `flex min-h-[42px] w-full items-center gap-[11px] rounded-lg px-[11px] text-left text-sm font-medium text-[#6f7975] hover:bg-[#edf4f0] hover:text-green dark:text-ink dark:hover:bg-green-soft max-[800px]:h-11 max-[800px]:w-11 max-[800px]:justify-center max-[800px]:p-0 max-[800px]:text-[0px] max-[620px]:h-11 max-[620px]:w-[52px] ${isActive ? 'bg-[#edf4f0] text-green dark:bg-green-soft' : ''} ${sidebarCollapsed ? 'w-11 justify-center gap-0 px-0 text-[0px]' : ''}`}>
            <LayoutDashboard size={18} className="shrink-0" /> {!sidebarCollapsed && <span className="truncate">{t('overview')}</span>}
          </NavLink>
          <button type="button" className={`flex min-h-[42px] w-full items-center gap-[11px] rounded-lg border-0 bg-transparent px-[11px] text-left text-sm font-medium text-[#6f7975] hover:bg-[#edf4f0] hover:text-green dark:text-ink dark:hover:bg-green-soft max-[800px]:h-11 max-[800px]:w-11 max-[800px]:justify-center max-[800px]:p-0 max-[800px]:text-[0px] max-[620px]:h-11 max-[620px]:w-[52px] ${sidebarCollapsed ? 'w-11 justify-center gap-0 px-0' : ''}`} onClick={() => {
            if (location.pathname === '/') {
              document.getElementById('folders-section')?.scrollIntoView({ behavior: 'smooth' })
            } else {
              navigate('/')
              window.setTimeout(() => document.getElementById('folders-section')?.scrollIntoView({ behavior: 'smooth' }), 0)
            }
          }}>
            <FolderClosed size={18} className="shrink-0" />
            {!sidebarCollapsed && <span className="truncate">{t('myFolders')}</span>}
          </button>
          <NavLink to="/responses" className={({ isActive }) => `flex min-h-[42px] w-full items-center gap-[11px] rounded-lg px-[11px] text-left text-sm font-medium text-[#6f7975] hover:bg-[#edf4f0] hover:text-green dark:text-ink dark:hover:bg-green-soft max-[800px]:h-11 max-[800px]:w-11 max-[800px]:justify-center max-[800px]:p-0 max-[800px]:text-[0px] max-[620px]:h-11 max-[620px]:w-[52px] ${isActive ? 'bg-[#edf4f0] text-green dark:bg-green-soft' : ''} ${sidebarCollapsed ? 'w-11 justify-center gap-0 px-0 text-[0px]' : ''}`}>
            <MessageSquareText size={18} className="shrink-0" /> {!sidebarCollapsed && <span className="truncate">{t('responses')}</span>}
          </NavLink>
          <NavLink to="/collaborations" className={({ isActive }) => `flex min-h-[42px] w-full items-center gap-[11px] rounded-lg px-[11px] text-left text-sm font-medium text-[#6f7975] hover:bg-[#edf4f0] hover:text-green dark:text-ink dark:hover:bg-green-soft max-[800px]:h-11 max-[800px]:w-11 max-[800px]:justify-center max-[800px]:p-0 max-[800px]:text-[0px] max-[620px]:h-11 max-[620px]:w-[52px] ${isActive ? 'bg-[#edf4f0] text-green dark:bg-green-soft' : ''} ${sidebarCollapsed ? 'w-11 justify-center gap-0 px-0 text-[0px]' : ''}`}>
            <UsersRound size={18} className="shrink-0" /> {!sidebarCollapsed && <span className="truncate">{t('collaborations')}</span>}
          </NavLink>
        </nav>
        <div className="mt-auto max-[800px]:w-full max-[620px]:hidden">
          <div className={`flex items-center gap-2 px-[10px] pb-[18px] pt-[14px] text-xs text-[#87918c] max-[800px]:hidden ${sidebarCollapsed ? 'hidden' : ''}`}>
            <span className="size-[7px] rounded-full bg-[#6da78f]" />
            <span>{t('sidebarNote')}</span>
          </div>
          <NavLink to="/profile" className={({ isActive }) => `flex items-center gap-[10px] border-t border-line px-2 py-3 hover:rounded-[9px] hover:bg-[#f1f5f2] dark:hover:bg-green-soft max-[800px]:justify-center max-[800px]:px-0 ${isActive ? 'rounded-[9px] bg-[#f1f5f2] dark:bg-green-soft' : ''}`}>
            <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#dcece4] text-[11px] font-bold text-green dark:bg-[#30483a] dark:text-[#c1e0cf]">{initials}</span>
            <span className={`grid min-w-0 gap-0.5 max-[800px]:hidden ${sidebarCollapsed ? 'hidden' : ''}`}>
              <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-[#39433f] dark:text-[#e5ece8]">{user?.name || t('profile')}</strong>
              <small className="text-[11px] text-[#9aa39f]">{t('personalWorkspace')}</small>
            </span>
            <UserRound size={17} className={`ml-auto text-[#9aa39f] max-[800px]:hidden ${sidebarCollapsed ? 'hidden' : ''}`} />
          </NavLink>
        </div>
      </aside>
      <main className={`min-h-screen bg-canvas dark:bg-[#141a17] dark:text-[#e5ece8] max-[800px]:ml-[70px] max-[800px]:w-[calc(100%-70px)] max-[620px]:mb-[61px] max-[620px]:ml-0 max-[620px]:w-full ${sidebarCollapsed ? 'ml-[76px] w-[calc(100%-76px)]' : 'ml-[248px] w-[calc(100%-248px)]'}`}>
        <header className="sticky top-0 z-[3] flex h-[70px] items-center justify-between border-b border-[rgba(230,233,229,0.8)] bg-[rgba(247,248,246,0.9)] px-12 backdrop-blur-xl dark:border-[#303b35] dark:bg-[rgba(20,26,23,0.92)] max-[620px]:h-[59px] max-[620px]:px-[17px]">
          <div className="flex items-center gap-[9px] text-xs text-[#9aa39f]"><span>{t('workspace')}</span><span className="text-[#c1c8c4]">/</span><strong className="font-semibold text-[#57625d] dark:text-[#e5ece8]">{location.pathname.startsWith('/profile') ? t('profile') : location.pathname.startsWith('/folders') ? t('folder') : location.pathname.startsWith('/forms') ? t('form') : location.pathname.startsWith('/responses') ? t('responses') : location.pathname.startsWith('/collaborations') ? t('collaborations') : t('overview')}</strong></div>
          <button className="inline-flex min-h-[38px] items-center justify-center gap-[9px] rounded-[9px] bg-green px-[13px] text-sm font-semibold text-white shadow-[0_3px_8px_rgba(38,91,76,0.14)] hover:-translate-y-px hover:bg-green-dark disabled:cursor-not-allowed disabled:opacity-60 max-[620px]:min-h-[35px] max-[620px]:px-[10px] max-[620px]:text-[11px]" onClick={() => setFormModalOpen(true)}>
            <FilePlus2 size={17} /> <span>{t('newForm')}</span>
          </button>
        </header>
        <div className="mx-auto w-full max-w-[1120px] px-12 pb-[65px] pt-[34px] max-[1100px]:px-8 max-[620px]:px-[17px] max-[620px]:pb-[42px] max-[620px]:pt-[21px]"><Outlet /></div>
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
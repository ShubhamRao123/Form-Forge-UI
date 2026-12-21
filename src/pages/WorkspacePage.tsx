import { ArrowRight, FileText, FolderClosed, FolderPlus, Plus, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getFolders, getUnfiledForms } from '../api/forms'
import { CreateFolderModal } from '../components/CreateFolderModal'
import { CreateFormModal } from '../components/CreateFormModal'
import { useTranslation } from '../context/i18n-context'
import type { Folder, FormRecord } from '../types'

function formattedDate(date: string, language: string) {
  return new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' }).format(new Date(date))
}

export function WorkspacePage() {
  const navigate = useNavigate()
  const { language, t } = useTranslation()
  const [folders, setFolders] = useState<Folder[]>([])
  const [forms, setForms] = useState<FormRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [folderModalOpen, setFolderModalOpen] = useState(false)
  const [formModalOpen, setFormModalOpen] = useState(false)

  async function loadWorkspace() {
    setError('')
    setLoading(true)
    try {
      const [nextFolders, nextForms] = await Promise.all([getFolders(), getUnfiledForms()])
      setFolders(nextFolders)
      setForms(nextForms)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('couldNotLoad'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([getFolders(), getUnfiledForms()])
      .then(([nextFolders, nextForms]) => {
        if (active) {
          setFolders(nextFolders)
          setForms(nextForms)
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : t('couldNotLoad'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <>
      <section className="welcome-panel">
        <div className="welcome-copy">
          <div className="page-eyebrow"><Sparkles size={14} /> {t('yourCreativeSpace')}</div>
          <h1>{t('welcomeFirst')}<br /><span>{t('welcomeSecond')}</span></h1>
          <p>{t('workspaceDescription')}</p>
          <button className="button button-primary welcome-action" onClick={() => setFormModalOpen(true)}>
            <Plus size={17} /> {t('startNewForm')}
          </button>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="art-sun" />
          <span className="art-card art-card-back"><span /><span /><span /></span>
          <span className="art-card art-card-front"><i /><i /><i /><b /></span>
          <span className="art-spark art-spark-one">✳</span>
          <span className="art-spark art-spark-two">✦</span>
        </div>
      </section>

      {error && <div className="inline-error" role="alert">{error}<button className="button button-quiet" onClick={() => void loadWorkspace()}>{t('retry')}</button></div>}
      {loading ? (
        <div className="section-loader"><span className="spinner" /> {t('loadingWorkspace')}</div>
      ) : (
        <>
          <section className="content-section" id="folders-section">
            <div className="section-heading">
              <div><p className="section-kicker">{t('stayOrganized')}</p><h2>{t('yourFolders')} <span className="count-pill">{folders.length}</span></h2></div>
              <button className="button button-outline" onClick={() => setFolderModalOpen(true)}><FolderPlus size={16} /> {t('newFolder')}</button>
            </div>
            {folders.length ? (
              <div className="folder-grid">
                {folders.map((folder, index) => (
                  <button className={`folder-card folder-tone-${index % 4}`} key={folder._id} onClick={() => navigate(`/folders/${folder._id}`)}>
                    <span className="folder-card-icon"><FolderClosed size={20} /></span>
                    <span className="folder-card-name">{folder.name}</span>
                    <span className="folder-card-description">{folder.description || t('folderDescriptionFallback')}</span>
                    <span className="folder-card-bottom"><span>{t('updatedPrefix')} {formattedDate(folder.updatedAt, language)}</span><ArrowRight size={16} /></span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-panel">
                <span className="empty-icon"><FolderClosed size={21} /></span>
                <div><h3>{t('noFolders')}</h3><p>{t('createFolderHint')}</p></div>
                <button className="button button-quiet" onClick={() => setFolderModalOpen(true)}>{t('createFolderAction')} <ArrowRight size={15} /></button>
              </div>
            )}
          </section>

          <section className="content-section unfiled-section">
            <div className="section-heading">
              <div><p className="section-kicker">{t('quickAccess')}</p><h2>{t('unfiledForms')} <span className="count-pill">{forms.length}</span></h2></div>
              <button className="button button-quiet" onClick={() => setFormModalOpen(true)}>{t('createForm')} <ArrowRight size={15} /></button>
            </div>
            {forms.length ? (
              <div className="form-list">
                {forms.map((form) => (
                  <button className="form-row" key={form._id} onClick={() => navigate(`/forms/${form.formID}`)}>
                    <span className="form-row-icon"><FileText size={18} /></span>
                    <span className="form-row-copy"><strong>{form.name}</strong><small>{form.description || `${form.inputs.length} questions`}</small></span>
                    <span className={`status-pill status-${form.status}`}>{form.status === 'draft' ? t('draftStatus') : form.status === 'published' ? t('published') : form.status === 'archived' ? t('archivedStatus') : form.status}</span>
                    <span className="form-row-date">{formattedDate(form.updatedAt, language)}</span>
                    <ArrowRight size={16} className="form-row-arrow" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-panel empty-panel-small">
                <span className="empty-icon"><FileText size={20} /></span>
                <div><h3>{t('formsAppear')}</h3><p>{t('createFromScratch')}</p></div>
                <button className="button button-quiet" onClick={() => setFormModalOpen(true)}><Plus size={15} /> {t('newForm')}</button>
              </div>
            )}
          </section>
        </>
      )}
      {folderModalOpen && <CreateFolderModal onClose={() => setFolderModalOpen(false)} onCreated={() => {
        setFolderModalOpen(false)
        void loadWorkspace()
      }} />}
      {formModalOpen && <CreateFormModal onClose={() => setFormModalOpen(false)} onCreated={(form) => navigate(`/forms/${form.formID}`)} />}
    </>
  )
}
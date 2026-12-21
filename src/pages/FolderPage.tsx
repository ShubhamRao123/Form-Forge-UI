import { ArrowLeft, FileText, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getFolder, getFolderForms } from '../api/forms'
import { CreateFormModal } from '../components/CreateFormModal'
import { useTranslation } from '../context/i18n-context'
import type { Folder, FormRecord } from '../types'

export function FolderPage() {
  const { folderId = '' } = useParams()
  const navigate = useNavigate()
  const { language, t } = useTranslation()
  const [folder, setFolder] = useState<Folder | null>(null)
  const [forms, setForms] = useState<FormRecord[]>([])
  const [loadedFolderId, setLoadedFolderId] = useState('')
  const loading = loadedFolderId !== folderId
  const [error, setError] = useState('')
  const [formModalOpen, setFormModalOpen] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([getFolder(folderId), getFolderForms(folderId)])
      .then(([folderResult, formResults]) => {
        if (active) {
          setFolder(folderResult)
          setForms(formResults)
          setError('')
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : t('couldNotLoad'))
      })
      .finally(() => {
        if (active) setLoadedFolderId(folderId)
      })
    return () => { active = false }
  }, [folderId])

  if (loading) return <div className="section-loader"><span className="spinner" /> {t('loadingFolder')}</div>
  if (error || !folder) {
    return <div className="error-state"><p className="page-eyebrow">{t('folderLabel')}</p><h1>{t('formUnavailable')}</h1><p>{error || t('notAvailable')}</p><Link className="button button-outline" to="/">{t('backToWorkspace')}</Link></div>
  }

  return (
    <>
      <div className="page-back"><Link to="/"><ArrowLeft size={15} /> {t('workspace')}</Link><span>/</span><span>{folder.name}</span></div>
      <section className="folder-hero">
        <span className="folder-hero-icon"><FileText size={22} /></span>
        <p className="page-eyebrow">{t('folderLabel')}</p>
        <h1>{folder.name}</h1>
        <p>{folder.description || t('folderDescriptionFallback')}</p>
      </section>
      <section className="content-section folder-forms-section">
        <div className="section-heading">
          <div><p className="section-kicker">{t('inThisFolder')}</p><h2>{t('forms')} <span className="count-pill">{forms.length}</span></h2></div>
          <button className="button button-primary" onClick={() => setFormModalOpen(true)}><Plus size={16} /> {t('newForm')}</button>
        </div>
        {forms.length ? (
          <div className="form-list">
            {forms.map((form) => (
              <button className="form-row" key={form._id} onClick={() => navigate(`/forms/${form.formID}`)}>
                <span className="form-row-icon"><FileText size={18} /></span>
                <span className="form-row-copy"><strong>{form.name}</strong><small>{form.description || `${form.inputs.length} questions`}</small></span>
                <span className={`status-pill status-${form.status}`}>{form.status === 'draft' ? t('draftStatus') : form.status === 'published' ? t('published') : form.status === 'archived' ? t('archivedStatus') : form.status}</span>
                <span className="form-row-date">{new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' }).format(new Date(form.updatedAt))}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <span className="empty-icon"><FileText size={20} /></span>
            <div><h3>{t('folderReady')}</h3><p>{t('folderFirstHint')}</p></div>
            <button className="button button-quiet" onClick={() => setFormModalOpen(true)}>{t('createFormSubmit')} <Plus size={15} /></button>
          </div>
        )}
      </section>
      {formModalOpen && <CreateFormModal folderId={folder._id} onClose={() => setFormModalOpen(false)} onCreated={(form) => navigate(`/forms/${form.formID}`)} />}
    </>
  )
}
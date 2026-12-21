import { ArrowLeft, FileText, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getFolder, getFolderForms } from '../api/forms'
import { CreateFormModal } from '../components/CreateFormModal'
import type { Folder, FormRecord } from '../types'

export function FolderPage() {
  const { folderId = '' } = useParams()
  const navigate = useNavigate()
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
        if (active) setError(reason instanceof Error ? reason.message : 'Could not load this folder.')
      })
      .finally(() => {
        if (active) setLoadedFolderId(folderId)
      })
    return () => { active = false }
  }, [folderId])

  if (loading) return <div className="section-loader"><span className="spinner" /> Opening folder</div>
  if (error || !folder) {
    return <div className="error-state"><p className="page-eyebrow">FOLDER UNAVAILABLE</p><h1>We couldn't open this folder.</h1><p>{error || 'Folder not found.'}</p><Link className="button button-outline" to="/">Back to workspace</Link></div>
  }

  return (
    <>
      <div className="page-back"><Link to="/"><ArrowLeft size={15} /> Workspace</Link><span>/</span><span>{folder.name}</span></div>
      <section className="folder-hero">
        <span className="folder-hero-icon"><FileText size={22} /></span>
        <p className="page-eyebrow">FOLDER</p>
        <h1>{folder.name}</h1>
        <p>{folder.description || 'Forms collected in one place.'}</p>
      </section>
      <section className="content-section folder-forms-section">
        <div className="section-heading">
          <div><p className="section-kicker">IN THIS FOLDER</p><h2>Forms <span className="count-pill">{forms.length}</span></h2></div>
          <button className="button button-primary" onClick={() => setFormModalOpen(true)}><Plus size={16} /> New form</button>
        </div>
        {forms.length ? (
          <div className="form-list">
            {forms.map((form) => (
              <button className="form-row" key={form._id} onClick={() => navigate(`/forms/${form.formID}`)}>
                <span className="form-row-icon"><FileText size={18} /></span>
                <span className="form-row-copy"><strong>{form.name}</strong><small>{form.description || `${form.inputs.length} questions`}</small></span>
                <span className={`status-pill status-${form.status}`}>{form.status}</span>
                <span className="form-row-date">{new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(form.updatedAt))}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <span className="empty-icon"><FileText size={20} /></span>
            <div><h3>This folder is ready for its first form</h3><p>Start by creating a form in this folder.</p></div>
            <button className="button button-quiet" onClick={() => setFormModalOpen(true)}>Create a form <Plus size={15} /></button>
          </div>
        )}
      </section>
      {formModalOpen && <CreateFormModal folderId={folder._id} onClose={() => setFormModalOpen(false)} onCreated={(form) => navigate(`/forms/${form.formID}`)} />}
    </>
  )
}
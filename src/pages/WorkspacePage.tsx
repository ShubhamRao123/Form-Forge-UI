import { ArrowRight, FileText, FolderClosed, FolderPlus, Plus, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getFolders, getUnfiledForms } from '../api/forms'
import { CreateFolderModal } from '../components/CreateFolderModal'
import { CreateFormModal } from '../components/CreateFormModal'
import type { Folder, FormRecord } from '../types'

function formattedDate(date: string) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(date))
}

export function WorkspacePage() {
  const navigate = useNavigate()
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
      setError(reason instanceof Error ? reason.message : 'Could not load your workspace.')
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
        if (active) setError(reason instanceof Error ? reason.message : 'Could not load your workspace.')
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
          <div className="page-eyebrow"><Sparkles size={14} /> YOUR CREATIVE SPACE</div>
          <h1>A place for your<br /><span>best questions.</span></h1>
          <p>Organize your work into folders, or start a form right away.</p>
          <button className="button button-primary welcome-action" onClick={() => setFormModalOpen(true)}>
            <Plus size={17} /> Start a new form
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

      {error && <div className="inline-error" role="alert">{error}<button className="button button-quiet" onClick={() => void loadWorkspace()}>Try again</button></div>}
      {loading ? (
        <div className="section-loader"><span className="spinner" /> Loading your workspace</div>
      ) : (
        <>
          <section className="content-section" id="folders-section">
            <div className="section-heading">
              <div><p className="section-kicker">STAY ORGANIZED</p><h2>Your folders <span className="count-pill">{folders.length}</span></h2></div>
              <button className="button button-outline" onClick={() => setFolderModalOpen(true)}><FolderPlus size={16} /> New folder</button>
            </div>
            {folders.length ? (
              <div className="folder-grid">
                {folders.map((folder, index) => (
                  <button className={`folder-card folder-tone-${index % 4}`} key={folder._id} onClick={() => navigate(`/folders/${folder._id}`)}>
                    <span className="folder-card-icon"><FolderClosed size={20} /></span>
                    <span className="folder-card-name">{folder.name}</span>
                    <span className="folder-card-description">{folder.description || 'A space for related forms.'}</span>
                    <span className="folder-card-bottom"><span>Updated {formattedDate(folder.updatedAt)}</span><ArrowRight size={16} /></span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-panel">
                <span className="empty-icon"><FolderClosed size={21} /></span>
                <div><h3>No folders yet</h3><p>Create a folder to keep related forms together.</p></div>
                <button className="button button-quiet" onClick={() => setFolderModalOpen(true)}>Create a folder <ArrowRight size={15} /></button>
              </div>
            )}
          </section>

          <section className="content-section unfiled-section">
            <div className="section-heading">
              <div><p className="section-kicker">QUICK ACCESS</p><h2>Unfiled forms <span className="count-pill">{forms.length}</span></h2></div>
              <button className="button button-quiet" onClick={() => setFormModalOpen(true)}>Create form <ArrowRight size={15} /></button>
            </div>
            {forms.length ? (
              <div className="form-list">
                {forms.map((form) => (
                  <button className="form-row" key={form._id} onClick={() => navigate(`/forms/${form.formID}`)}>
                    <span className="form-row-icon"><FileText size={18} /></span>
                    <span className="form-row-copy"><strong>{form.name}</strong><small>{form.description || `${form.inputs.length} questions`}</small></span>
                    <span className={`status-pill status-${form.status}`}>{form.status}</span>
                    <span className="form-row-date">{formattedDate(form.updatedAt)}</span>
                    <ArrowRight size={16} className="form-row-arrow" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-panel empty-panel-small">
                <span className="empty-icon"><FileText size={20} /></span>
                <div><h3>Your forms will show up here</h3><p>Create one from scratch, with or without a folder.</p></div>
                <button className="button button-quiet" onClick={() => setFormModalOpen(true)}><Plus size={15} /> New form</button>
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
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { FileText, FolderClosed } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getAllFolders, getAllForms } from '../api/forms'
import { useTranslation } from '../context/i18n-context'
import type { Folder, FormRecord } from '../types'

const FormResponsesPage = lazy(() =>
  import('./FormResponsesPage').then(({ FormResponsesPage: Page }) => ({ default: Page })),
)

export function ResponsesPage() {
  const { formId } = useParams()
  const { t } = useTranslation()
  const [folders, setFolders] = useState<Folder[]>([])
  const [forms, setForms] = useState<FormRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getAllFolders(), getAllForms()])
      .then(([nextFolders, nextForms]) => {
        if (active) {
          setFolders(nextFolders)
          setForms(nextForms)
          setError('')
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Could not load your forms.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const formsByFolder = useMemo(() => {
    const grouped = new Map<string, FormRecord[]>()
    for (const form of forms) {
      if (!form.folderID) continue
      const folderForms = grouped.get(form.folderID) || []
      folderForms.push(form)
      grouped.set(form.folderID, folderForms)
    }
    return grouped
  }, [forms])
  const unfiledForms = useMemo(() => forms.filter((form) => !form.folderID), [forms])

  return (
    <section className="responses-library">
      <header className="responses-library-heading">
        <div>
          <p className="page-eyebrow">{t('responseAnalytics')}</p>
          <h1>{t('responses')}</h1>
          <p>{t('responsesHint')}</p>
        </div>
      </header>

      {error && <div className="inline-error" role="alert">{error}</div>}
      {loading ? (
        <div className="section-loader"><span className="spinner" /> {t('loadingWorkspace')}</div>
      ) : (
        <div className="responses-library-layout">
          <aside className="responses-library-tree" aria-label={t('responses')}>
            <h2>{t('myFolders')}</h2>
            {folders.map((folder) => {
              const folderForms = formsByFolder.get(folder._id) || []
              return (
                <section className="responses-folder-group" key={folder._id}>
                  <h3><FolderClosed size={16} /> <span>{folder.name}</span></h3>
                  {folderForms.length > 0 ? (
                    <div className="responses-form-links">
                      {folderForms.map((form) => (
                        <Link
                          className={`responses-form-link${form.formID === formId ? ' active' : ''}`}
                          key={form._id}
                          to={`/responses/${encodeURIComponent(form.formID)}`}
                        >
                          <FileText size={15} /><span>{form.name}</span>
                        </Link>
                      ))}
                    </div>
                  ) : <p className="responses-folder-empty">{t('forms')}: 0</p>}
                </section>
              )
            })}
            {unfiledForms.length > 0 && (
              <section className="responses-folder-group">
                <h3><FolderClosed size={16} /> <span>{t('unfiledForms')}</span></h3>
                <div className="responses-form-links">
                  {unfiledForms.map((form) => (
                    <Link
                      className={`responses-form-link${form.formID === formId ? ' active' : ''}`}
                      key={form._id}
                      to={`/responses/${encodeURIComponent(form.formID)}`}
                    >
                      <FileText size={15} /><span>{form.name}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {folders.length === 0 && forms.length === 0 && (
              <div className="responses-tree-empty">{t('noResponses')}</div>
            )}
          </aside>

          <div className="responses-library-detail">
            {formId ? (
              <Suspense fallback={<div className="section-loader"><span className="spinner" /> {t('responses')}</div>}>
                <FormResponsesPage selectedFormId={formId} />
              </Suspense>
            ) : (
              <div className="responses-selection-empty">
                <FileText size={24} />
                <h2>{t('noResponses')}</h2>
                <p>{t('responsesHint')}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

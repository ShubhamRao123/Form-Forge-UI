import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { FileText, FolderClosed } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getAllFolders, getAllForms } from '../api/forms'
import { getCollaboratorWorkspace } from '../api/collaboration'
import { useTranslation } from '../context/i18n-context'
import type { Folder, FormRecord } from '../types'

const FormResponsesPage = lazy(() =>
  import('./FormResponsesPage').then(({ FormResponsesPage: Page }) => ({ default: Page })),
)

export function ResponsesPage() {
  const { formId } = useParams()
  const [searchParams] = useSearchParams()
  const ownerId = searchParams.get('ownerId') || undefined
  const { t } = useTranslation()
  const [folders, setFolders] = useState<Folder[]>([])
  const [forms, setForms] = useState<FormRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const workspacePromise = ownerId
      ? getCollaboratorWorkspace(ownerId).then(({ folders: nextFolders, forms: nextForms }) => [nextFolders, nextForms] as const)
      : Promise.all([getAllFolders(), getAllForms()])
    workspacePromise.then(([nextFolders, nextForms]) => {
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
  }, [ownerId])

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
    <section>
      <header className="mb-6 mt-2">
        <div>
          <p className="text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('responseAnalytics')}</p>
          <h1 className="my-[7px] text-[29px] tracking-[-0.7px] text-ink">{t('responses')}</h1>
          <p className="text-sm text-muted">{t('responsesHint')}</p>
        </div>
      </header>

      {error && <div className="rounded-[9px] border border-[#f0d7d1] bg-[#fff8f6] p-3.5 text-xs text-[#954c43]" role="alert">{error}</div>}
      {loading ? (
        <div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('loadingWorkspace')}</div>
      ) : (
        <div className="grid grid-cols-[minmax(210px,250px)_minmax(0,1fr)] items-start gap-5 max-[900px]:grid-cols-1">
          <aside className="min-w-0 rounded-xl border border-line bg-paper px-[14px] py-[18px] dark:border-[#303b35] dark:bg-[#1c2420]" aria-label={t('responses')}>
            <h2 className="mb-[14px] text-[15px] text-ink dark:text-[#e5ece8]">{ownerId ? t('sharedWorkspace') : t('myFolders')}</h2>
            {folders.map((folder) => {
              const folderForms = formsByFolder.get(folder._id) || []
              return (
                <section className="mt-4 first:mt-0" key={folder._id}>
                  <h3 className="flex items-center gap-2 text-[13px] font-semibold text-ink [overflow-wrap:anywhere] dark:text-[#e5ece8]"><FolderClosed className="shrink-0 text-green dark:text-[#81b99b]" size={16} /> <span>{folder.name}</span></h3>
                  {folderForms.length > 0 ? (
                    <div className="ml-[10px] mt-[7px] grid gap-[3px] border-l border-line pl-3">
                      {folderForms.map((form) => (
                        <Link
                          className={`flex min-w-0 items-center gap-2 rounded-[7px] px-[7px] py-2 text-xs text-muted hover:bg-green-soft hover:text-green dark:text-[#a1ada6] dark:hover:bg-[#25392f] dark:hover:text-[#81b99b] ${form.formID === formId ? 'bg-green-soft text-green dark:bg-[#25392f] dark:text-[#81b99b]' : ''}`}
                          key={form._id}
                          to={`/responses/${encodeURIComponent(form.formID)}${ownerId ? `?ownerId=${encodeURIComponent(ownerId)}` : ''}`}
                        >
                          <FileText className="shrink-0" size={15} /><span className="overflow-hidden text-ellipsis whitespace-nowrap">{form.name}</span>
                        </Link>
                      ))}
                    </div>
                  ) : <p className="ml-6 mt-2 text-xs text-muted">{t('forms')}: 0</p>}
                </section>
              )
            })}
            {unfiledForms.length > 0 && (
              <section className="mt-4">
                <h3 className="flex items-center gap-2 text-[13px] font-semibold text-ink [overflow-wrap:anywhere] dark:text-[#e5ece8]"><FolderClosed className="shrink-0 text-green dark:text-[#81b99b]" size={16} /> <span>{t('unfiledForms')}</span></h3>
                <div className="ml-[10px] mt-[7px] grid gap-[3px] border-l border-line pl-3">
                  {unfiledForms.map((form) => (
                    <Link
                      className={`flex min-w-0 items-center gap-2 rounded-[7px] px-[7px] py-2 text-xs text-muted hover:bg-green-soft hover:text-green dark:text-[#a1ada6] dark:hover:bg-[#25392f] dark:hover:text-[#81b99b] ${form.formID === formId ? 'bg-green-soft text-green dark:bg-[#25392f] dark:text-[#81b99b]' : ''}`}
                      key={form._id}
                      to={`/responses/${encodeURIComponent(form.formID)}${ownerId ? `?ownerId=${encodeURIComponent(ownerId)}` : ''}`}
                    >
                      <FileText className="shrink-0" size={15} /><span className="overflow-hidden text-ellipsis whitespace-nowrap">{form.name}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {folders.length === 0 && forms.length === 0 && (
              <div className="ml-6 mt-2 text-xs text-muted">{t('noResponses')}</div>
            )}
          </aside>

          <div className="min-w-0">
            {formId ? (
              <Suspense fallback={<div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('responses')}</div>}>
                <FormResponsesPage selectedFormId={formId} ownerId={ownerId} />
              </Suspense>
            ) : (
              <div className="grid justify-items-center rounded-xl border border-dashed border-line px-6 py-[65px] text-center text-muted">
                <FileText size={24} />
                <h2 className="mb-1.5 mt-[14px] text-[17px] text-ink">{t('noResponses')}</h2>
                <p className="text-[13px]">{t('responsesHint')}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

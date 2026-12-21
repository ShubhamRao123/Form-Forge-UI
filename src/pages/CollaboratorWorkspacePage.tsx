import { ArrowLeft, ArrowRight, FileText, FolderClosed, MessageSquareText, PencilLine, UsersRound } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCollaboratorWorkspace } from '../api/collaboration'
import type { CollaborationWorkspace } from '../api/collaboration'
import { useTranslation } from '../context/i18n-context'
import type { FormRecord } from '../types'

export function CollaboratorWorkspacePage() {
  const { userId = '' } = useParams()
  const { t } = useTranslation()
  const [workspace, setWorkspace] = useState<CollaborationWorkspace | null>(null)
  const [loadedUserId, setLoadedUserId] = useState('')
  const [error, setError] = useState('')
  const loading = loadedUserId !== userId

  useEffect(() => {
    let active = true
    getCollaboratorWorkspace(userId)
      .then((result) => {
        if (active) {
          setWorkspace(result)
          setError('')
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : t('workspaceUnavailable'))
      })
      .finally(() => {
        if (active) setLoadedUserId(userId)
      })
    return () => { active = false }
  }, [userId, t])

  const formsByFolder = useMemo(() => {
    const grouped = new Map<string, FormRecord[]>()
    for (const form of workspace?.forms ?? []) {
      if (!form.folderID) continue
      const contents = grouped.get(form.folderID) || []
      contents.push(form)
      grouped.set(form.folderID, contents)
    }
    return grouped
  }, [workspace])

  if (loading) return <div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('loadingCollaborations')}</div>
  if (error || !workspace) {
    return <div className="grid max-w-[520px] justify-items-start gap-[13px] pt-[75px]"><p className="m-0 text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('collaborations')}</p><h1 className="m-0 font-heading text-[30px] font-bold text-[#26332e] dark:text-ink">{t('workspaceUnavailable')}</h1><p className="mb-[5px] text-[13px] text-muted">{error || t('workspaceUnavailable')}</p><Link className="inline-flex min-h-[42px] items-center justify-center rounded-[9px] border border-line bg-paper px-4 text-sm font-semibold text-ink hover:bg-[#fbfcfb] dark:hover:bg-[#28332d]" to="/collaborations">{t('collaborations')}</Link></div>
  }

  const unfiledForms = workspace.forms.filter((form) => !form.folderID)
  const formLink = (formId: string, route: 'forms' | 'responses') => `/${route}/${encodeURIComponent(formId)}?ownerId=${encodeURIComponent(workspace.owner._id)}`

  return (
    <section>
      <div className="mb-6 flex items-center gap-2.5 text-[11px] text-[#a0a9a4]"><Link className="inline-flex items-center gap-1.5 text-[#6f7b75] hover:text-green" to="/collaborations"><ArrowLeft size={15} /> {t('collaborations')}</Link><span>/</span><span>{workspace.owner.name}</span></div>
      <header className="mb-7 rounded-[14px] border border-[#e5ebe5] bg-[#f0f5ef] px-[28px] py-[25px] dark:border-line dark:bg-[#222c26]">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#dceae0] text-green"><UsersRound size={21} /></span>
          <div className="min-w-0">
            <p className="mb-1 text-[10px] font-bold tracking-[1.1px] text-[#6d8b7d]">{t('workspaceFor')}</p>
            <h1 className="m-0 overflow-hidden text-ellipsis whitespace-nowrap font-heading text-[25px] font-bold tracking-[-0.8px] text-[#26332e] dark:text-ink">{workspace.owner.name}</h1>
            <p className="mt-1 text-xs text-muted">{workspace.owner.email}</p>
          </div>
        </div>
        <p className="mb-0 mt-4 text-xs text-[#788780] dark:text-muted">{t('sharedWorkspaceIntro')}</p>
      </header>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="m-0 flex items-center gap-2.5 font-heading text-[19px] font-bold text-ink">{t('forms')} <span className="grid h-[22px] min-w-[23px] place-items-center rounded-[7px] bg-[#ecefeb] px-1.5 text-[10px] font-semibold text-[#79847e] dark:bg-[#2a3930] dark:text-[#b6c8bc]">{workspace.forms.length}</span></h2>
      </div>

      {workspace.forms.length ? (
        <div className="grid gap-4">
          {workspace.folders.map((folder) => {
            const forms = formsByFolder.get(folder._id) || []
            if (!forms.length) return null
            return (
              <section className="rounded-xl border border-line bg-paper p-4 dark:border-[#303b35] dark:bg-[#1c2420]" key={folder._id}>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink"><FolderClosed size={16} className="text-green" /> {folder.name}</h3>
                <div className="grid gap-2">{forms.map((form) => (
                  <div className="flex items-center justify-between gap-4 rounded-lg border border-line px-3.5 py-3 max-[560px]:items-start max-[560px]:flex-col" key={form._id}>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-[9px] bg-[#eff4f0] text-[#698374] dark:bg-[#2a3930] dark:text-[#b6c8bc]"><FileText size={17} /></span>
                      <span className="grid min-w-0 gap-1"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-ink">{form.name}</strong><small className="text-[10px] text-muted">{form.description || `${form.inputs.length} ${t('questions')}`}</small></span>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Link className="inline-flex min-h-[33px] items-center gap-1.5 rounded-lg border border-line px-2.5 text-[11px] font-semibold text-ink hover:bg-canvas" to={formLink(form.formID, 'forms')}><PencilLine size={13} /> {t('editForm')}</Link>
                      <Link className="inline-flex min-h-[33px] items-center gap-1.5 rounded-lg bg-green-soft px-2.5 text-[11px] font-semibold text-green hover:bg-[#dcece4] dark:hover:bg-[#30483a]" to={formLink(form.formID, 'responses')}><MessageSquareText size={13} /> {t('viewResponses')}</Link>
                    </div>
                  </div>
                ))}</div>
              </section>
            )
          })}
          {unfiledForms.length > 0 && (
            <section className="rounded-xl border border-line bg-paper p-4 dark:border-[#303b35] dark:bg-[#1c2420]">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink"><FolderClosed size={16} className="text-green" /> {t('unfiledForms')}</h3>
              <div className="grid gap-2">{unfiledForms.map((form) => (
                <div className="flex items-center justify-between gap-4 rounded-lg border border-line px-3.5 py-3 max-[560px]:items-start max-[560px]:flex-col" key={form._id}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-[9px] bg-[#eff4f0] text-[#698374] dark:bg-[#2a3930] dark:text-[#b6c8bc]"><FileText size={17} /></span>
                    <span className="grid min-w-0 gap-1"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-ink">{form.name}</strong><small className="text-[10px] text-muted">{form.description || `${form.inputs.length} ${t('questions')}`}</small></span>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link className="inline-flex min-h-[33px] items-center gap-1.5 rounded-lg border border-line px-2.5 text-[11px] font-semibold text-ink hover:bg-canvas" to={formLink(form.formID, 'forms')}><PencilLine size={13} /> {t('editForm')}</Link>
                    <Link className="inline-flex min-h-[33px] items-center gap-1.5 rounded-lg bg-green-soft px-2.5 text-[11px] font-semibold text-green hover:bg-[#dcece4] dark:hover:bg-[#30483a]" to={formLink(form.formID, 'responses')}><MessageSquareText size={13} /> {t('viewResponses')}</Link>
                  </div>
                </div>
              ))}</div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid justify-items-center rounded-xl border border-dashed border-line px-6 py-[60px] text-center text-muted">
          <FileText size={24} />
          <h2 className="mb-1.5 mt-[14px] text-[17px] text-ink">{t('noSharedForms')}</h2>
          <p className="text-[13px]">{t('sharedWorkspaceIntro')}</p>
        </div>
      )}
      <Link className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-green hover:underline" to="/collaborations">{t('collaborations')} <ArrowRight size={14} /></Link>
    </section>
  )
}

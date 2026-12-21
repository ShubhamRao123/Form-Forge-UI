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

  if (loading) return <div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('loadingFolder')}</div>
  if (error || !folder) {
    return <div className="grid max-w-[520px] justify-items-start gap-[13px] pt-[75px]"><p className="m-0 text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('folderLabel')}</p><h1 className="m-0 font-heading text-[30px] font-bold tracking-[-1.6px] text-[#26332e] dark:text-ink">{t('formUnavailable')}</h1><p className="mb-[5px] text-[13px] text-muted">{error || t('notAvailable')}</p><Link className="inline-flex min-h-[42px] items-center justify-center gap-[9px] rounded-[9px] border border-line bg-paper px-4 text-sm font-semibold text-ink hover:border-[#b7c8c0] hover:bg-[#fbfcfb] dark:hover:bg-[#28332d]" to="/">{t('backToWorkspace')}</Link></div>
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-2.5 text-[11px] text-[#a0a9a4]"><Link className="inline-flex items-center gap-1.5 text-[#6f7b75] hover:text-green" to="/"><ArrowLeft size={15} /> {t('workspace')}</Link><span>/</span><span>{folder.name}</span></div>
      <section className="rounded-[14px] border border-[#e5ebe5] bg-[#f0f5ef] px-[31px] pb-[31px] pt-[29px] dark:border-line dark:bg-[#222c26] max-[620px]:p-[23px]">
        <span className="mb-[17px] grid size-[42px] place-items-center rounded-xl bg-[#dceae0] text-green"><FileText size={22} /></span>
        <p className="mb-[7px] text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('folderLabel')}</p>
        <h1 className="m-0 font-heading text-[31px] font-bold tracking-[-1px] text-[#26332e] dark:text-ink">{folder.name}</h1>
        <p className="mt-[9px] text-xs text-[#788780] dark:text-muted">{folder.description || t('folderDescriptionFallback')}</p>
      </section>
      <section className="mt-[37px]">
        <div className="mb-[18px] flex items-end justify-between gap-5 max-[620px]:items-start">
          <div><p className="mb-[7px] text-[9px] font-bold tracking-[1px] text-[#9aa39f]">{t('inThisFolder')}</p><h2 className="m-0 flex items-center gap-2.5 font-heading text-[19px] font-bold tracking-[-0.5px] text-[#303b36] dark:text-ink max-[620px]:text-[17px]">{t('forms')} <span className="grid h-[22px] min-w-[23px] place-items-center rounded-[7px] bg-[#ecefeb] px-1.5 text-[10px] font-semibold tracking-normal text-[#79847e]">{forms.length}</span></h2></div>
          <button className="inline-flex min-h-[42px] items-center justify-center gap-[9px] rounded-[9px] bg-green px-4 text-sm font-semibold text-white hover:bg-green-dark max-[620px]:min-h-[34px] max-[620px]:px-[10px] max-[620px]:text-[10px]" onClick={() => setFormModalOpen(true)}><Plus size={16} /> {t('newForm')}</button>
        </div>
        {forms.length ? (
          <div className="overflow-hidden rounded-xl border border-line bg-white dark:bg-paper">
            {forms.map((form) => (
              <button className="flex min-h-[71px] w-full items-center gap-[14px] border-0 border-b border-[#eef0ed] bg-white px-[17px] py-3 text-left hover:bg-[#fbfcfa] dark:border-line dark:bg-paper max-[620px]:min-h-[65px] max-[620px]:gap-[9px] max-[620px]:px-[10px] [&:last-child]:border-b-0" key={form._id} onClick={() => navigate(`/forms/${form.formID}`)}>
                <span className="grid size-[37px] shrink-0 place-items-center rounded-[10px] bg-[#eff4f0] text-[#698374] dark:bg-[#2a3930] dark:text-[#b6c8bc] max-[620px]:size-8"><FileText size={18} /></span>
                <span className="grid min-w-0 flex-1 gap-1"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-[#414b46] dark:text-ink max-[620px]:text-[11px]">{form.name}</strong><small className="overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-[#949d98] dark:text-muted">{form.description || `${form.inputs.length} questions`}</small></span>
                <span className={`inline-flex min-h-[22px] items-center rounded-full px-2 text-[9px] font-semibold capitalize ${form.status === 'draft' ? 'bg-[#f7f1e4] text-[#927446]' : form.status === 'published' ? 'bg-[#e8f4eb] text-[#367253]' : form.status === 'archived' ? 'bg-[#eceef0] text-[#7a7f84]' : 'bg-[#f0f2ef] text-[#7c857f]'} dark:bg-[#2a3930] dark:text-[#b6c8bc] max-[620px]:px-1.5 max-[620px]:text-[8px]`}>{form.status === 'draft' ? t('draftStatus') : form.status === 'published' ? t('published') : form.status === 'archived' ? t('archivedStatus') : form.status}</span>
                <span className="text-[10px] text-[#9ba39f] dark:text-muted max-[620px]:hidden">{new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' }).format(new Date(form.updatedAt))}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex min-h-[104px] items-center gap-[14px] rounded-xl border border-dashed border-[#dce3dd] bg-white/60 p-[18px] dark:border-line dark:bg-paper max-[620px]:flex-wrap max-[620px]:gap-[10px] max-[620px]:p-[14px]">
            <span className="grid size-[38px] shrink-0 place-items-center rounded-[11px] bg-[#edf4ee] text-[#769180]"><FileText size={20} /></span>
            <div className="min-w-0 flex-1 max-[620px]:w-[calc(100%-50px)] max-[620px]:flex-none"><h3 className="mb-1 text-xs font-semibold text-[#4a554f] dark:text-ink">{t('folderReady')}</h3><p className="text-[11px] text-[#8a948e] dark:text-muted">{t('folderFirstHint')}</p></div>
            <button className="ml-auto inline-flex items-center gap-2 rounded px-2 py-1 text-xs font-semibold text-green hover:bg-green-soft max-[620px]:ml-[46px]" onClick={() => setFormModalOpen(true)}>{t('createFormSubmit')} <Plus size={15} /></button>
          </div>
        )}
      </section>
      {formModalOpen && <CreateFormModal folderId={folder._id} onClose={() => setFormModalOpen(false)} onCreated={(form) => navigate(`/forms/${form.formID}`)} />}
    </>
  )
}
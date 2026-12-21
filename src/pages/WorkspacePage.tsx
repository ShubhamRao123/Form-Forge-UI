import { ArrowRight, FileText, FolderClosed, FolderPlus, Plus, Sparkles, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getFolders, getUnfiledForms } from '../api/forms'
import { getCollaborations } from '../api/collaboration'
import type { CollaborationRequestRecord } from '../api/collaboration'
import { CreateFolderModal } from '../components/CreateFolderModal'
import { CreateFormModal } from '../components/CreateFormModal'
import { useAuth } from '../context/auth-context'
import { useTranslation } from '../context/i18n-context'
import type { Folder, FormRecord } from '../types'

function formattedDate(date: string, language: string) {
  return new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' }).format(new Date(date))
}

export function WorkspacePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { language, t } = useTranslation()
  const [folders, setFolders] = useState<Folder[]>([])
  const [forms, setForms] = useState<FormRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [folderModalOpen, setFolderModalOpen] = useState(false)
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [collaborations, setCollaborations] = useState<CollaborationRequestRecord[]>([])
  const [collaborationError, setCollaborationError] = useState('')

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
  }, [t])

  useEffect(() => {
    let active = true
    getCollaborations()
      .then((connections) => {
        if (active) setCollaborations(connections)
      })
      .catch((reason: unknown) => {
        if (active) setCollaborationError(reason instanceof Error ? reason.message : t('couldNotLoad'))
      })
    return () => { active = false }
  }, [t])

  function collaboratorFor(connection: CollaborationRequestRecord) {
    return connection.from.email === user?.email ? connection.to : connection.from
  }

  return (
    <>
      <section className="relative flex min-h-[286px] items-center justify-between overflow-hidden rounded-[17px] border border-[#e8eee8] bg-[#f0f5ef] px-11 py-[38px] dark:border-line dark:bg-[#222c26] max-[620px]:min-h-[290px] max-[620px]:items-start max-[620px]:px-[22px] max-[620px]:py-[25px]">
        <div className="relative z-[1]">
          <div className="mb-[13px] flex items-center gap-[7px] text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]"><Sparkles size={14} /> {t('yourCreativeSpace')}</div>
          <h1 className="m-0 font-heading text-[clamp(30px,3.2vw,43px)] font-bold leading-[1.15] tracking-[-1.6px] text-[#26332e] dark:text-[#e5ece8] max-[620px]:text-[30px]">{t('welcomeFirst')}<br /><span className="text-green dark:text-[#81b99b]">{t('welcomeSecond')}</span></h1>
          <p className="my-[14px] mb-[23px] text-[13px] text-[#718079] dark:text-muted max-[620px]:max-w-[240px] max-[620px]:text-[11px] max-[620px]:leading-[1.6]">{t('workspaceDescription')}</p>
          <button className="inline-flex min-h-[41px] items-center justify-center gap-[9px] rounded-[9px] bg-green px-4 text-sm font-semibold text-white shadow-[0_3px_8px_rgba(38,91,76,0.14)] hover:-translate-y-px hover:bg-green-dark" onClick={() => setFormModalOpen(true)}>
            <Plus size={17} /> {t('startNewForm')}
          </button>
        </div>
        <div className="absolute right-[2%] top-0 h-full w-[44%] max-[1100px]:right-[-3%] max-[1100px]:w-[48%] max-[620px]:bottom-[-27px] max-[620px]:top-auto max-[620px]:h-[170px] max-[620px]:w-[65%] max-[620px]:right-[-1%] max-[620px]:opacity-[0.78]" aria-hidden="true">
          <span className="absolute right-[26%] top-[30px] size-[190px] rounded-full bg-[#e1ece0] max-[620px]:right-[16%] max-[620px]:top-[7px] max-[620px]:size-[140px]" />
          <span className="absolute right-[14%] top-[30px] flex h-[223px] w-[201px] rotate-[9deg] flex-col gap-[14px] rounded-[13px] border border-[rgba(225,233,225,0.9)] bg-[#dae8df] p-[27px_24px] shadow-[0_15px_34px_rgba(46,75,58,0.1)] max-[620px]:right-[10%] max-[620px]:top-[30px] max-[620px]:h-[156px] max-[620px]:w-[145px] max-[620px]:gap-[9px] max-[620px]:p-[19px]">
            <span className="mb-[9px] h-[22px] w-[76%] rounded bg-[rgba(90,130,108,0.19)]" /><span className="h-[7px] rounded bg-[rgba(90,130,108,0.19)]" /><span className="h-[7px] rounded bg-[rgba(90,130,108,0.19)]" /></span>
          <span className="absolute right-[30%] top-12 flex h-[223px] w-[201px] -rotate-[5deg] flex-col gap-[14px] rounded-[13px] border border-[rgba(225,233,225,0.9)] bg-white p-[27px_24px] shadow-[0_15px_34px_rgba(46,75,58,0.1)] max-[620px]:top-[30px] max-[620px]:h-[156px] max-[620px]:w-[145px] max-[620px]:gap-[9px] max-[620px]:p-[19px]">
            <i className="mb-[2px] h-[25px] w-[70%] rounded bg-[#dce8df] max-[620px]:h-[18px]" /><i className="h-[7px] w-full rounded-[5px] bg-[#edf0ec]" /><i className="h-[7px] w-full rounded-[5px] bg-[#edf0ec]" /><b className="mt-auto h-[26px] w-[54px] rounded-md bg-green max-[620px]:h-5 max-[620px]:w-[43px]" /></span>
          <span className="absolute right-[7%] top-[43px] text-[25px] text-[#d88d70] max-[620px]:top-[17px]">✳</span>
          <span className="absolute bottom-[42px] right-[75%] text-[21px] text-[#90b4a1]">✦</span>
        </div>
      </section>

      <section className="mt-5 rounded-xl border border-line bg-paper px-5 py-4 dark:border-[#303b35] dark:bg-[#1c2420]">
        <div className="flex items-center justify-between gap-4 max-[560px]:items-start">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-green-soft text-green"><UsersRound size={19} /></span>
            <div><h2 className="text-sm font-semibold text-ink">{t('connectedWorkspaces')}</h2><p className="mt-1 text-xs text-muted">{t('collaborationIntro')}</p></div>
          </div>
          <Link className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-green-soft px-3 text-xs font-semibold text-green hover:bg-[#dcece4] dark:hover:bg-[#30483a]" to="/collaborations">{t('collaborations')} <ArrowRight size={14} /></Link>
        </div>
        {collaborationError && <p className="mt-3 text-xs text-[#954c43]" role="alert">{collaborationError}</p>}
        {collaborations.length > 0 && <div className="mt-4 grid grid-cols-2 gap-2 max-[620px]:grid-cols-1">
          {collaborations.map((connection) => {
            const collaborator = collaboratorFor(connection)
            return <Link className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5 hover:border-[#c9d8cf] hover:bg-canvas" key={connection._id} to={`/collaborations/${collaborator._id}`}>
              <span className="min-w-0"><strong className="block overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-ink">{collaborator.name}</strong><small className="mt-0.5 block overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-muted">{collaborator.email}</small></span>
              <ArrowRight size={15} className="shrink-0 text-green" />
            </Link>
          })}
        </div>}
      </section>

      {error && <div className="flex items-center justify-between gap-[14px] rounded-[9px] border border-[#f0d7d1] bg-[#fff8f6] p-3.5 text-xs text-[#954c43]" role="alert">{error}<button className="rounded px-2 py-1 text-[11px] text-[#954c43] hover:bg-[#fbeeea]" onClick={() => void loadWorkspace()}>{t('retry')}</button></div>}
      {loading ? (
        <div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('loadingWorkspace')}</div>
      ) : (
        <>
          <section className="mt-[42px]" id="folders-section">
            <div className="mb-[18px] flex items-end justify-between gap-5 max-[620px]:items-start">
              <div><p className="mb-[7px] text-[9px] font-bold tracking-[1px] text-[#9aa39f]">{t('stayOrganized')}</p><h2 className="m-0 flex items-center gap-2.5 font-heading text-[19px] font-bold tracking-[-0.5px] text-[#303b36] dark:text-ink max-[620px]:text-[17px]">{t('yourFolders')} <span className="grid h-[22px] min-w-[23px] place-items-center rounded-[7px] bg-[#ecefeb] px-1.5 text-[10px] font-semibold tracking-normal text-[#79847e] dark:bg-[#2a3930] dark:text-[#b6c8bc]">{folders.length}</span></h2></div>
              <button className="inline-flex min-h-[42px] items-center justify-center gap-[9px] rounded-[9px] border border-line bg-paper px-4 text-sm font-semibold text-ink hover:border-[#b7c8c0] hover:bg-[#fbfcfb] dark:hover:bg-[#28332d] max-[620px]:min-h-[34px] max-[620px]:px-[10px] max-[620px]:text-[10px]" onClick={() => setFolderModalOpen(true)}><FolderPlus size={16} /> {t('newFolder')}</button>
            </div>
            {folders.length ? (
              <div className="grid grid-cols-3 gap-[13px] max-[1100px]:grid-cols-2 max-[620px]:grid-cols-2 max-[620px]:gap-[9px]">
                {folders.map((folder, index) => (
                  <button className="flex min-h-[166px] flex-col items-start rounded-xl border border-line bg-paper p-[17px_17px_14px] text-left transition hover:-translate-y-0.5 hover:border-[#c9d8cf] hover:shadow-[0_8px_24px_rgba(42,64,52,0.07)] dark:border-[#303b35] dark:bg-[#1c2420] dark:hover:border-[#405347] max-[620px]:min-h-[151px] max-[620px]:p-[13px]" key={folder._id} onClick={() => navigate(`/folders/${folder._id}`)}>
                    <span className={`mb-[15px] grid size-9 place-items-center rounded-[10px] max-[620px]:mb-[11px] ${index % 4 === 1 ? 'bg-[#fbefe8] text-[#bd785f]' : index % 4 === 2 ? 'bg-[#eef0f8] text-[#6979a0]' : index % 4 === 3 ? 'bg-[#f7f0e2] text-[#9a7a4d]' : 'bg-[#eaf3ed] text-[#487966]'}`}><FolderClosed size={20} /></span>
                    <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-[#39443f] dark:text-[#e5ece8] max-[620px]:text-[11px]">{folder.name}</span>
                    <span className="mt-[5px] line-clamp-1 max-w-full overflow-hidden text-[11px] leading-[1.4] text-[#8a938e] dark:text-[#a1ada6]">{folder.description || t('folderDescriptionFallback')}</span>
                    <span className="mt-auto flex w-full items-center justify-between pt-4 text-[10px] text-[#9aa39e] max-[620px]:text-[9px]"><span>{t('updatedPrefix')} {formattedDate(folder.updatedAt, language)}</span><ArrowRight size={16} className="text-[#82948b]" /></span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[104px] items-center gap-[14px] rounded-xl border border-dashed border-[#dce3dd] bg-white/60 p-[18px] dark:border-[#303b35] dark:bg-[#1c2420] max-[620px]:flex-wrap max-[620px]:gap-[10px] max-[620px]:p-[14px]">
                <span className="grid size-[38px] shrink-0 place-items-center rounded-[11px] bg-[#edf4ee] text-[#769180]"><FolderClosed size={21} /></span>
                <div className="min-w-0 flex-1 max-[620px]:w-[calc(100%-50px)] max-[620px]:flex-none"><h3 className="mb-1 text-xs font-semibold text-[#4a554f] dark:text-ink">{t('noFolders')}</h3><p className="text-[11px] text-[#8a948e] dark:text-muted">{t('createFolderHint')}</p></div>
                <button className="inline-flex items-center gap-2 rounded px-2 py-1 text-xs font-semibold text-green hover:bg-green-soft max-[620px]:ml-[46px]" onClick={() => setFolderModalOpen(true)}>{t('createFolderAction')} <ArrowRight size={15} /></button>
              </div>
            )}
          </section>

          <section className="mt-[47px]">
            <div className="mb-[18px] flex items-end justify-between gap-5 max-[620px]:items-start">
              <div><p className="mb-[7px] text-[9px] font-bold tracking-[1px] text-[#9aa39f]">{t('quickAccess')}</p><h2 className="m-0 flex items-center gap-2.5 font-heading text-[19px] font-bold tracking-[-0.5px] text-[#303b36] dark:text-ink max-[620px]:text-[17px]">{t('unfiledForms')} <span className="grid h-[22px] min-w-[23px] place-items-center rounded-[7px] bg-[#ecefeb] px-1.5 text-[10px] font-semibold tracking-normal text-[#79847e] dark:bg-[#2a3930] dark:text-[#b6c8bc]">{forms.length}</span></h2></div>
              <button className="inline-flex items-center gap-2 rounded px-2 py-1 text-xs font-semibold text-green hover:bg-green-soft dark:hover:bg-green-soft" onClick={() => setFormModalOpen(true)}>{t('createForm')} <ArrowRight size={15} /></button>
            </div>
            {forms.length ? (
              <div className="overflow-hidden rounded-xl border border-line bg-white dark:border-[#303b35] dark:bg-[#1c2420]">
                {forms.map((form) => (
                  <button className="flex min-h-[71px] w-full items-center gap-[14px] border-0 border-b border-[#eef0ed] bg-white px-[17px] py-3 text-left hover:bg-[#fbfcfa] dark:border-[#303b35] dark:bg-[#1c2420] max-[620px]:min-h-[65px] max-[620px]:gap-[9px] max-[620px]:px-[10px] [&:last-child]:border-b-0" key={form._id} onClick={() => navigate(`/forms/${form.formID}`)}>
                    <span className="grid size-[37px] shrink-0 place-items-center rounded-[10px] bg-[#eff4f0] text-[#698374] dark:bg-[#2a3930] dark:text-[#b6c8bc] max-[620px]:size-8"><FileText size={18} /></span>
                    <span className="grid min-w-0 flex-1 gap-1"><strong className="overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-[#414b46] dark:text-[#e5ece8] max-[620px]:text-[11px]">{form.name}</strong><small className="overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-[#949d98] dark:text-[#a1ada6]">{form.description || `${form.inputs.length} questions`}</small></span>
                    <span className={`inline-flex min-h-[22px] items-center rounded-full px-2 text-[9px] font-semibold capitalize ${form.status === 'draft' ? 'bg-[#f7f1e4] text-[#927446]' : form.status === 'published' ? 'bg-[#e8f4eb] text-[#367253]' : form.status === 'archived' ? 'bg-[#eceef0] text-[#7a7f84]' : 'bg-[#f0f2ef] text-[#7c857f]'} dark:bg-[#2a3930] dark:text-[#b6c8bc] max-[620px]:px-1.5 max-[620px]:text-[8px]`}>{form.status === 'draft' ? t('draftStatus') : form.status === 'published' ? t('published') : form.status === 'archived' ? t('archivedStatus') : form.status}</span>
                    <span className="text-[10px] text-[#9ba39f] dark:text-muted max-[620px]:hidden">{formattedDate(form.updatedAt, language)}</span>
                    <ArrowRight size={16} className="text-[#aab1ad] max-[620px]:hidden" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[86px] items-center gap-[14px] rounded-xl border border-dashed border-[#dce3dd] bg-white/60 p-[18px] dark:border-[#303b35] dark:bg-[#1c2420] max-[620px]:flex-wrap max-[620px]:gap-[10px] max-[620px]:p-[14px]">
                <span className="grid size-[38px] shrink-0 place-items-center rounded-[11px] bg-[#edf4ee] text-[#769180]"><FileText size={20} /></span>
                <div className="min-w-0 flex-1 max-[620px]:w-[calc(100%-50px)] max-[620px]:flex-none"><h3 className="mb-1 text-xs font-semibold text-[#4a554f] dark:text-ink">{t('formsAppear')}</h3><p className="text-[11px] text-[#8a948e] dark:text-muted">{t('createFromScratch')}</p></div>
                <button className="inline-flex items-center gap-2 rounded px-2 py-1 text-xs font-semibold text-green hover:bg-green-soft max-[620px]:ml-[46px]" onClick={() => setFormModalOpen(true)}><Plus size={15} /> {t('newForm')}</button>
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
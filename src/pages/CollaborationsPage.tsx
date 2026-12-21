import { Check, Clock3, MailPlus, UsersRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  createCollaborationRequest,
  getCollaborations,
  getPendingCollaborationRequests,
  getSentCollaborationRequests,
  respondToCollaborationRequest,
} from '../api/collaboration'
import type { CollaborationRequestRecord, CollaborationUser } from '../api/collaboration'
import { useAuth } from '../context/auth-context'
import { useTranslation } from '../context/i18n-context'

function otherUser(request: CollaborationRequestRecord, email?: string) {
  return request.from.email === email ? request.to : request.from
}

export function CollaborationsPage() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const [pending, setPending] = useState<CollaborationRequestRecord[]>([])
  const [sent, setSent] = useState<CollaborationRequestRecord[]>([])
  const [connections, setConnections] = useState<CollaborationRequestRecord[]>([])
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [busyRequestId, setBusyRequestId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadCollaborations() {
    setError('')
    const [incoming, outgoing, accepted] = await Promise.all([
      getPendingCollaborationRequests(),
      getSentCollaborationRequests(),
      getCollaborations(),
    ])
    setPending(incoming)
    setSent(outgoing)
    setConnections(accepted)
  }

  useEffect(() => {
    let active = true
    Promise.all([
      getPendingCollaborationRequests(),
      getSentCollaborationRequests(),
      getCollaborations(),
    ])
      .then(([incoming, outgoing, accepted]) => {
        if (!active) return
        setPending(incoming)
        setSent(outgoing)
        setConnections(accepted)
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : t('couldNotLoad'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [t])

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSending(true)
    setError('')
    setNotice('')
    try {
      await createCollaborationRequest(email.trim())
      setEmail('')
      setNotice(t('requestSent'))
      await loadCollaborations()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('couldNotLoad'))
    } finally {
      setSending(false)
    }
  }

  async function handleResponse(requestId: string, status: 'accepted' | 'declined') {
    setBusyRequestId(requestId)
    setError('')
    setNotice('')
    try {
      await respondToCollaborationRequest(requestId, status)
      await loadCollaborations()
      setNotice(t('requestUpdated'))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('couldNotLoad'))
    } finally {
      setBusyRequestId('')
    }
  }

  function personCard(person: CollaborationUser, action?: React.ReactNode) {
    const initials = person.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    return (
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#dcece4] text-xs font-bold text-green dark:bg-[#30483a] dark:text-[#c1e0cf]">{initials || 'U'}</span>
        <span className="grid min-w-0 gap-0.5">
          <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-ink">{person.name}</strong>
          <small className="overflow-hidden text-ellipsis whitespace-nowrap text-[11px] text-muted">{person.email}</small>
        </span>
        {action}
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-[850px]">
      <header className="mb-7 mt-2">
        <p className="text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('workspace')}</p>
        <h1 className="my-[7px] text-[29px] tracking-[-0.7px] text-ink">{t('collaborations')}</h1>
        <p className="text-sm text-muted">{t('collaborationIntro')}</p>
      </header>

      {error && <div className="mb-4 rounded-[9px] border border-[#f0d7d1] bg-[#fff8f6] p-3.5 text-xs text-[#954c43]" role="alert">{error}</div>}
      {notice && <div className="mb-4 rounded-[9px] border border-[#d6e8dc] bg-[#f2f8f3] p-3.5 text-xs text-[#3b7454]" role="status">{notice}</div>}

      <form onSubmit={(event) => void handleSend(event)} className="mb-6 rounded-xl border border-line bg-paper p-5 dark:border-[#303b35] dark:bg-[#1c2420]">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-[11px] bg-green-soft text-green"><MailPlus size={19} /></span>
          <div><h2 className="text-[15px] font-semibold text-ink">{t('inviteCollaborator')}</h2><p className="mt-1 text-xs text-muted">{t('collaborationIntro')}</p></div>
        </div>
        <div className="flex gap-2.5 max-[560px]:flex-col">
          <input
            className="min-h-[42px] min-w-0 flex-1 rounded-[9px] border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-[#9bb9a8] dark:bg-[#141a17]"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              event.currentTarget.setCustomValidity('')
              setEmail(event.target.value)
            }}
            onInvalid={(event) => event.currentTarget.setCustomValidity(t('emailRequired'))}
            placeholder={t('emailAddress')}
            aria-label={t('emailAddress')}
          />
          <button className="inline-flex min-h-[42px] items-center justify-center rounded-[9px] bg-green px-4 text-sm font-semibold text-white hover:bg-green-dark disabled:opacity-60" type="submit" disabled={sending}>
            {sending ? t('sending') : t('sendRequest')}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('loadingCollaborations')}</div>
      ) : (
        <div className="grid gap-5">
          <section className="rounded-xl border border-line bg-paper p-5 dark:border-[#303b35] dark:bg-[#1c2420]">
            <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-ink"><UsersRound size={17} className="text-green" /> {t('incomingRequests')} <span className="rounded-full bg-green-soft px-2 py-0.5 text-[10px] text-green">{pending.length}</span></h2>
            {pending.length ? <div className="grid gap-3">
              {pending.map((request) => (
                <div className="flex items-center justify-between gap-4 rounded-lg border border-line px-3.5 py-3 max-[560px]:items-start max-[560px]:flex-col" key={request._id}>
                  {personCard(request.from, <span className="ml-2 hidden items-center gap-1 text-[10px] text-muted sm:flex"><Clock3 size={12} /> {t('pending')}</span>)}
                  <div className="flex shrink-0 gap-2">
                    <button className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-green px-3 text-xs font-semibold text-white hover:bg-green-dark disabled:opacity-60" disabled={busyRequestId === request._id} onClick={() => void handleResponse(request._id, 'accepted')}><Check size={14} /> {t('accept')}</button>
                    <button className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold text-muted hover:bg-canvas disabled:opacity-60" disabled={busyRequestId === request._id} onClick={() => void handleResponse(request._id, 'declined')}><X size={14} /> {t('decline')}</button>
                  </div>
                </div>
              ))}
            </div> : <p className="py-3 text-xs text-muted">{t('noIncomingRequests')}</p>}
          </section>

          <section className="rounded-xl border border-line bg-paper p-5 dark:border-[#303b35] dark:bg-[#1c2420]">
            <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-ink"><Clock3 size={17} className="text-green" /> {t('sentRequests')}</h2>
            {sent.length ? <div className="grid gap-3">
              {sent.map((request) => {
                const person = request.to
                return <div className="flex items-center justify-between gap-4 rounded-lg border border-line px-3.5 py-3" key={request._id}>
                  {personCard(person)}
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${request.status === 'accepted' ? 'bg-[#e8f4eb] text-[#367253]' : request.status === 'declined' ? 'bg-[#f7ece9] text-[#9b5b50]' : 'bg-[#f7f1e4] text-[#927446]'}`}>{t(request.status)}</span>
                </div>
              })}
            </div> : <p className="py-3 text-xs text-muted">{t('noSentRequests')}</p>}
          </section>

          <section className="rounded-xl border border-line bg-paper p-5 dark:border-[#303b35] dark:bg-[#1c2420]">
            <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-ink"><UsersRound size={17} className="text-green" /> {t('connectedWorkspaces')}</h2>
            {connections.length ? <div className="grid gap-3">
              {connections.map((connection) => {
                const collaborator = otherUser(connection, user?.email)
                return <div className="flex items-center justify-between gap-4 rounded-lg border border-line px-3.5 py-3 max-[560px]:items-start max-[560px]:flex-col" key={connection._id}>
                  {personCard(collaborator)}
                  <Link className="inline-flex min-h-[34px] shrink-0 items-center rounded-lg bg-green-soft px-3 text-xs font-semibold text-green hover:bg-[#dcece4] dark:hover:bg-[#30483a]" to={`/collaborations/${collaborator._id}`}>{t('openWorkspace')}</Link>
                </div>
              })}
            </div> : <p className="py-3 text-xs text-muted">{t('noCollaborators')}</p>}
          </section>
        </div>
      )}
    </section>
  )
}

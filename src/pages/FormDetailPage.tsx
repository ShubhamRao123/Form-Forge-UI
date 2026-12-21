import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getForm } from '../api/forms'
import { FormBuilderCanvas } from '../components/FormBuilderCanvas'
import type { FormRecord } from '../types'
import { useTranslation } from '../context/i18n-context'

export function FormDetailPage() {
  const { formId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const ownerId = searchParams.get('ownerId') || undefined
  const viewKey = `${formId}:${ownerId || ''}`
  const { t } = useTranslation()
  const [form, setForm] = useState<FormRecord | null>(null)
  const [loadedFormId, setLoadedFormId] = useState('')
  const loading = loadedFormId !== viewKey
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getForm(formId, ownerId)
      .then((result) => {
        if (active) {
          setForm(result)
          setError('')
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Could not load this form.')
      })
      .finally(() => {
        if (active) setLoadedFormId(viewKey)
      })
    return () => { active = false }
  }, [formId, ownerId, t, viewKey])

  if (loading) return <div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('loadingForm')}</div>
  if (error || !form) {
    return <div className="grid max-w-[520px] justify-items-start gap-[13px] pt-[75px]"><p className="m-0 text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('formUnavailable')}</p><h1 className="m-0 font-heading text-[30px] font-bold tracking-[-1.6px] text-[#26332e] dark:text-ink">{t('formUnavailable')}</h1><p className="mb-[5px] text-[13px] text-muted">{error || t('notAvailable')}</p><Link className="inline-flex min-h-[42px] items-center justify-center gap-[9px] rounded-[9px] border border-line bg-paper px-4 text-sm font-semibold text-ink hover:border-[#b7c8c0] hover:bg-[#fbfcfb] dark:hover:bg-[#28332d]" to="/">{t('backToWorkspace')}</Link></div>
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-2.5 text-[11px] text-[#a0a9a4]"><Link className="inline-flex items-center gap-1.5 text-[#6f7b75] hover:text-green" to={ownerId ? `/collaborations/${ownerId}` : form.folderID ? `/folders/${form.folderID}` : '/'}><ArrowLeft size={15} /> {ownerId ? t('collaborations') : form.folderID ? t('backToFolder') : t('workspace')}</Link><span>/</span><span>{form.name}</span></div>
      <FormBuilderCanvas form={form} onSaved={setForm} ownerId={ownerId} />
    </>
  )
}
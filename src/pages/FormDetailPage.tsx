import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getForm } from '../api/forms'
import { FormBuilderCanvas } from '../components/FormBuilderCanvas'
import type { FormRecord } from '../types'
import { useTranslation } from '../context/i18n-context'

export function FormDetailPage() {
  const { formId = '' } = useParams()
  const { t } = useTranslation()
  const [form, setForm] = useState<FormRecord | null>(null)
  const [loadedFormId, setLoadedFormId] = useState('')
  const loading = loadedFormId !== formId
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getForm(formId)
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
        if (active) setLoadedFormId(formId)
      })
    return () => { active = false }
  }, [formId])

  if (loading) return <div className="section-loader"><span className="spinner" /> {t('loadingForm')}</div>
  if (error || !form) {
    return <div className="error-state"><p className="page-eyebrow">{t('formUnavailable')}</p><h1>{t('formUnavailable')}</h1><p>{error || t('notAvailable')}</p><Link className="button button-outline" to="/">{t('backToWorkspace')}</Link></div>
  }

  return (
    <>
      <div className="page-back"><Link to={form.folderID ? `/folders/${form.folderID}` : '/'}><ArrowLeft size={15} /> {form.folderID ? t('backToFolder') : t('workspace')}</Link><span>/</span><span>{form.name}</span></div>
      <FormBuilderCanvas form={form} onSaved={setForm} />
    </>
  )
}
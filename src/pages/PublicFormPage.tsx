import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getPublishedForm, submitForm } from '../api/forms'
import { BrandMark } from '../components/BrandMark'
import { useTranslation } from '../context/i18n-context'
import type { FormInput, FormRecord } from '../types'

function fieldId(input: FormInput, index: number) {
  return input.fieldID || `legacy-${index}`
}

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read the selected image.'))
    }
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.readAsDataURL(file)
  })
}

export function PublicFormPage() {
  const { shareToken = '' } = useParams()
  const { t } = useTranslation()
  const [form, setForm] = useState<FormRecord | null>(null)
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    let active = true
    getPublishedForm(shareToken)
      .then((result) => {
        if (active) {
          setForm(result)
          setError('')
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : t('formUnavailable'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [shareToken, t])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return
    const missing = form.inputs.some((input, index) => {
      if (!input.required || input.type === 'Heading' || input.type === 'Image') return false
      const value = answers[fieldId(input, index)]
      return value === undefined || value === ''
    })
    if (missing) {
      setError(t('requiredError'))
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await submitForm(shareToken, answers)
      setSubmitted(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not submit your response.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleImageChange(id: string, file?: File) {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError(t('imageSizeError'))
      return
    }
    try {
      const dataUrl = await readImage(file)
      setAnswers((current) => ({ ...current, [id]: dataUrl }))
      setError('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not read the selected image.')
    }
  }

  if (loading) {
    return <main className="min-h-screen bg-canvas px-5 pb-6 pt-[34px] dark:bg-[#141a17] max-[560px]:px-3 max-[560px]:py-5"><div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('openForm')}</div></main>
  }
  if (!form) {
    return <main className="min-h-screen bg-canvas px-5 pb-6 pt-[34px] dark:bg-[#141a17] max-[560px]:px-3 max-[560px]:py-5"><div className="mx-auto w-full max-w-[760px] rounded-[14px] border border-line bg-paper p-[46px_34px] text-center shadow-[var(--shadow)] dark:border-[#303b35] dark:bg-[#1c2420]"><BrandMark /><h1 className="text-[clamp(24px,4vw,34px)] tracking-[-0.8px] text-ink dark:text-[#e5ece8]">{t('formUnavailable')}</h1><p className="text-[13px] text-muted">{error}</p></div></main>
  }

  return (
    <main className="min-h-screen bg-canvas px-5 pb-6 pt-[34px] dark:bg-[#141a17] max-[560px]:px-3 max-[560px]:py-5">
      <div className="mx-auto mb-[22px] w-full max-w-[760px]"><BrandMark /></div>
      <section className="mx-auto w-full max-w-[760px] overflow-hidden rounded-[14px] border border-line bg-paper shadow-[var(--shadow)] dark:border-[#303b35] dark:bg-[#1c2420]">
        <header className="border-b border-line border-t-[7px] border-t-green bg-[#f9fbf9] px-[34px] py-[30px] dark:border-[#303b35] dark:bg-[#222c26] max-[560px]:px-5">
          <h1 className="m-0 text-[clamp(24px,4vw,34px)] tracking-[-0.8px] text-ink dark:text-[#e5ece8]">{form.name}</h1>
          {form.description && <p className="mt-[9px] text-sm leading-[1.65] text-muted">{form.description}</p>}
        </header>
        {submitted ? (
          <div className="px-[34px] py-[46px] text-center" role="status">
            <span className="mx-auto mb-[15px] grid size-[42px] place-items-center rounded-full bg-green-soft text-[23px] text-green">✓</span>
            <h2 className="text-xl text-ink">{t('formSubmitted')}</h2>
            <p className="text-[13px] text-muted">{form.settings?.successMessage || t('success')}</p>
          </div>
        ) : (
          <form className="grid gap-6 px-[34px] pb-[34px] pt-[26px] max-[560px]:px-5" onSubmit={(event) => void handleSubmit(event)}>
            <p className="m-0 text-sm leading-[1.65] text-muted">{t('publicFormIntro')}</p>
            {form.inputs.map((input, index) => {
              const id = fieldId(input, index)
              if (input.type === 'Heading') {
                return <h2 className="mb-[-12px] mt-[6px] text-[19px] text-ink" key={id}>{input.content}</h2>
              }
              if (input.type === 'Image') {
                return input.imageUrl
                  ? <img className="block max-h-[360px] max-w-full rounded-[10px] object-contain" key={id} src={input.imageUrl} alt={input.altText || ''} />
                  : null
              }
              const controlId = `response-${id}`
              const value = answers[id]
              return (
                <div className="grid gap-2" key={id}>
                  <label className="text-sm font-semibold text-ink dark:text-[#e5ece8]" htmlFor={controlId}>
                    {input.label}
                    {input.required && <span className="text-[#c5755e]"> *</span>}
                  </label>
                  {input.helpText && <p className="my-[-3px] text-xs text-muted">{input.helpText}</p>}
                  {input.type === 'Textarea' ? (
                    <textarea
                      className="min-h-11 w-full resize-y rounded-lg border border-line bg-paper px-3 py-2.5 text-ink focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]"
                      id={controlId}
                      required={input.required}
                      placeholder={input.placeholder}
                      rows={input.rows || 4}
                      value={typeof value === 'string' ? value : ''}
                      onChange={(event) => setAnswers((current) => ({ ...current, [id]: event.target.value }))}
                    />
                  ) : input.type === 'Select' ? (
                    <select
                      className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-ink focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]"
                      id={controlId}
                      required={input.required}
                      value={typeof value === 'string' ? value : ''}
                      onChange={(event) => setAnswers((current) => ({ ...current, [id]: event.target.value }))}
                    >
                      <option value="">{input.placeholder || t('chooseOption')}</option>
                      {(input.options || []).map((option, optionIndex) => {
                        const optionText = typeof option === 'string' ? option : String(option)
                        return <option key={`${optionText}-${optionIndex}`} value={optionText}>{optionText}</option>
                      })}
                    </select>
                  ) : input.type === 'Checkbox' ? (
                    <label                     className="flex items-center gap-[9px] text-ink" htmlFor={controlId}>
                      <input
                        className="accent-green"
                        id={controlId}
                        type="checkbox"
                        checked={value === true}
                        onChange={(event) => setAnswers((current) => ({ ...current, [id]: event.target.checked }))}
                      />
                      {input.placeholder || t('yes')}
                    </label>
                  ) : input.type === 'ImageUpload' ? (
                    <>
                      <input
                        className="w-full rounded-lg border border-dashed border-line bg-canvas p-3 text-muted file:mr-3 file:rounded-md file:border-0 file:bg-green-soft file:px-3 file:py-1 file:text-green dark:border-[#303b35] dark:bg-[#141a17] dark:text-[#a1ada6]"
                        id={controlId}
                        type="file"
                        accept="image/*"
                        required={input.required && !value}
                        onChange={(event) => void handleImageChange(id, event.target.files?.[0])}
                      />
                      {typeof value === 'string' && value.startsWith('data:image/')
                        ? <img className="max-h-[180px] max-w-[220px] rounded-lg border border-line object-contain" src={value} alt={input.label || ''} />
                        : <small className="my-[-3px] text-xs text-muted">{t('uploadPrompt')} · 5 MB max</small>}
                    </>
                  ) : (
                    <input
                      className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-ink focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]"
                      id={controlId}
                      type={input.type === 'Date' ? 'date' : input.inputType || 'text'}
                      required={input.required}
                      placeholder={input.placeholder}
                      value={typeof value === 'string' ? value : ''}
                      onChange={(event) => setAnswers((current) => ({ ...current, [id]: event.target.value }))}
                    />
                  )}
                </div>
              )
            })}
            {error && <p className="m-0 text-[13px] text-[#b34a42]" role="alert">{error}</p>}
            <button type="submit" className="min-h-[42px] min-w-40 justify-self-start rounded-[9px] bg-green px-4 font-semibold text-white hover:bg-green-dark disabled:cursor-not-allowed disabled:opacity-60" disabled={submitting}>
              {submitting ? t('submitting') : form.settings?.submitButtonText || t('submit')}
            </button>
          </form>
        )}
      </section>
      <footer className="mx-auto w-full max-w-[760px] py-5 text-center text-[13px] text-muted">Made with FormForge</footer>
    </main>
  )
}

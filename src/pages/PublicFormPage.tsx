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
    return <main className="public-form-page"><div className="section-loader"><span className="spinner" /> {t('openForm')}</div></main>
  }
  if (!form) {
    return <main className="public-form-page"><div className="public-form-unavailable"><BrandMark /><h1>{t('formUnavailable')}</h1><p>{error}</p></div></main>
  }

  return (
    <main className="public-form-page">
      <div className="public-form-brand"><BrandMark /></div>
      <section className="public-form-card">
        <header className="public-form-heading">
          <h1>{form.name}</h1>
          {form.description && <p>{form.description}</p>}
        </header>
        {submitted ? (
          <div className="public-form-success" role="status">
            <span>✓</span>
            <h2>{t('formSubmitted')}</h2>
            <p>{form.settings?.successMessage || t('success')}</p>
          </div>
        ) : (
          <form className="public-form-fields" onSubmit={(event) => void handleSubmit(event)}>
            <p className="public-form-intro">{t('publicFormIntro')}</p>
            {form.inputs.map((input, index) => {
              const id = fieldId(input, index)
              if (input.type === 'Heading') {
                return <h2 className="public-form-section-heading" key={id}>{input.content}</h2>
              }
              if (input.type === 'Image') {
                return input.imageUrl
                  ? <img className="public-form-image" key={id} src={input.imageUrl} alt={input.altText || ''} />
                  : null
              }
              const controlId = `response-${id}`
              const value = answers[id]
              return (
                <div className="public-form-field" key={id}>
                  <label htmlFor={controlId}>
                    {input.label}
                    {input.required && <span className="required-mark"> *</span>}
                  </label>
                  {input.helpText && <p>{input.helpText}</p>}
                  {input.type === 'Textarea' ? (
                    <textarea
                      id={controlId}
                      required={input.required}
                      placeholder={input.placeholder}
                      rows={input.rows || 4}
                      value={typeof value === 'string' ? value : ''}
                      onChange={(event) => setAnswers((current) => ({ ...current, [id]: event.target.value }))}
                    />
                  ) : input.type === 'Select' ? (
                    <select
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
                    <label className="public-form-checkbox" htmlFor={controlId}>
                      <input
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
                        id={controlId}
                        type="file"
                        accept="image/*"
                        required={input.required && !value}
                        onChange={(event) => void handleImageChange(id, event.target.files?.[0])}
                      />
                      {typeof value === 'string' && value.startsWith('data:image/')
                        ? <img className="public-upload-preview" src={value} alt={input.label || ''} />
                        : <small>{t('uploadPrompt')} · 5 MB max</small>}
                    </>
                  ) : (
                    <input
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
            {error && <p className="public-form-error" role="alert">{error}</p>}
            <button type="submit" className="button button-primary public-form-submit" disabled={submitting}>
              {submitting ? t('submitting') : form.settings?.submitButtonText || t('submit')}
            </button>
          </form>
        )}
      </section>
      <footer className="public-form-footer">Made with FormForge</footer>
    </main>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Bar, Line } from 'react-chartjs-2'
import { Link, useParams } from 'react-router-dom'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend } from 'chart.js'
import { ArrowLeft } from 'lucide-react'
import { getFormSubmissions } from '../api/forms'
import { useTranslation } from '../context/i18n-context'
import type { FormAnswer, FormInput, FormRecord, FormSubmission } from '../types'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend)

function fieldId(input: FormInput, index: number) {
  return input.fieldID || `legacy-${index}`
}

function answerMap(answers: FormAnswer[]) {
  return Object.fromEntries(answers.map((answer) => [answer.fieldID, answer.value]))
}

export function FormResponsesPage({ selectedFormId }: { selectedFormId?: string }) {
  const routeParams = useParams()
  const formId = selectedFormId ?? routeParams.formId ?? ''
  const { language, t } = useTranslation()
  const [form, setForm] = useState<FormRecord | null>(null)
  const [submissions, setSubmissions] = useState<FormSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getFormSubmissions(formId)
      .then((result) => {
        if (active) {
          setForm(result.form)
          setSubmissions(result.submissions)
          setError('')
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Could not load responses.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [formId])

  const fields = useMemo(
    () => form?.inputs.filter((input) => input.type !== 'Heading' && input.type !== 'Image') || [],
    [form],
  )
  const fieldCounts = useMemo(() => fields.map((field) => {
    const index = form?.inputs.indexOf(field) ?? 0
    const id = fieldId(field, index)
    return submissions.reduce((total, submission) => {
      const answer = answerMap(submission.answers)[id]
      return total + (answer !== undefined && answer !== '' ? 1 : 0)
    }, 0)
  }), [fields, form, submissions])

  const trend = useMemo(() => {
    const dates = Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setHours(0, 0, 0, 0)
      date.setDate(date.getDate() - (6 - index))
      return date
    })
    const formatter = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' })
    return {
      labels: dates.map((date) => formatter.format(date)),
      values: dates.map((date) => submissions.filter((submission) => {
        const submitted = new Date(submission.createdAt)
        return submitted.getFullYear() === date.getFullYear() &&
          submitted.getMonth() === date.getMonth() &&
          submitted.getDate() === date.getDate()
      }).length),
    }
  }, [language, submissions])

  function displayAnswer(value: FormAnswer['value']) {
    if (typeof value === 'boolean') return value ? t('yes') : t('no')
    return String(value)
  }

  if (loading) return <div className="section-loader"><span className="spinner" /> {t('responses')}</div>
  if (error || !form) {
    return <div className="error-state"><p className="page-eyebrow">{t('responseAnalytics')}</p><h1>{t('formUnavailable')}</h1><p>{error || 'Form not found.'}</p><Link className="button button-outline" to="/">{t('workspace')}</Link></div>
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  }

  return (
    <section className="responses-page">
      <div className="page-back"><Link to={`/forms/${form.formID}`}><ArrowLeft size={15} /> {t('backToForm')}</Link><span>/</span><span>{form.name}</span></div>
      <header className="responses-heading">
        <div><p className="page-eyebrow">{t('responseAnalytics')}</p><h1>{form.name}</h1><p>{form.description || t('responsesHint')}</p></div>
        <span className="responses-total"><strong>{submissions.length}</strong><small>{t('submissions')}</small></span>
      </header>
      <div className="response-stat-grid">
        <article className="response-stat-card"><span>{t('totalSubmissions')}</span><strong>{submissions.length}</strong></article>
        <article className="response-stat-card"><span>{t('completedAnswers')}</span><strong>{fieldCounts.reduce((sum, count) => sum + count, 0)}</strong></article>
      </div>
      <div className="response-chart-grid">
        <section className="response-panel">
          <h2>{t('submissionTrend')}</h2>
          <div className="response-chart"><Line data={{ labels: trend.labels, datasets: [{ label: t('submissions'), data: trend.values, borderColor: '#265b4c', backgroundColor: 'rgba(38, 91, 76, 0.13)', fill: true, tension: 0.35 }] }} options={chartOptions} /></div>
        </section>
        <section className="response-panel">
          <h2>{t('answerCounts')}</h2>
          <div className="response-chart"><Bar data={{ labels: fields.map((field) => field.label || t('answer')), datasets: [{ label: t('responses'), data: fieldCounts, backgroundColor: '#75a68c', borderRadius: 5 }] }} options={chartOptions} /></div>
        </section>
      </div>
      <section className="response-panel response-table-panel">
        <div className="response-table-heading"><div><h2>{t('submissionTable')}</h2><p>{submissions.length} {t('responseCount')}</p></div></div>
        {submissions.length === 0 ? (
          <div className="response-empty"><h3>{t('noSubmissions')}</h3><p>{t('responsesHint')}</p></div>
        ) : (
          <div className="response-table-scroll">
            <table className="response-table">
              <thead><tr><th>{t('submittedAt')}</th>{fields.map((field, index) => <th key={fieldId(field, index)}>{field.label}</th>)}</tr></thead>
              <tbody>
                {submissions.map((submission) => {
                  const answers = answerMap(submission.answers)
                  return (
                    <tr key={submission._id}>
                      <td>{new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(submission.createdAt))}</td>
                      {fields.map((field) => {
                        const index = form.inputs.indexOf(field)
                        const value = answers[fieldId(field, index)]
                        const image = typeof value === 'string' && value.startsWith('data:image/')
                        return <td key={fieldId(field, index)}>{image ? <a href={value} target="_blank" rel="noreferrer"><img className="response-image-thumb" src={value} alt={field.label || t('image')} /></a> : value === undefined || value === '' ? '—' : displayAnswer(value)}</td>
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  )
}

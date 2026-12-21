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

export function FormResponsesPage({ selectedFormId, ownerId }: { selectedFormId?: string; ownerId?: string }) {
  const routeParams = useParams()
  const formId = selectedFormId ?? routeParams.formId ?? ''
  const { language, t } = useTranslation()
  const [form, setForm] = useState<FormRecord | null>(null)
  const [submissions, setSubmissions] = useState<FormSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getFormSubmissions(formId, ownerId)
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
  }, [formId, ownerId, t])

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

  if (loading) return <div className="flex min-h-[190px] items-center justify-center gap-[11px] text-[13px] text-[#829089]"><span className="size-[17px] animate-spin rounded-full border-2 border-[#dce6df] border-t-green" /> {t('responses')}</div>
  if (error || !form) {
    return <div className="grid max-w-[520px] justify-items-start gap-[13px] pt-[75px]"><p className="m-0 text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('responseAnalytics')}</p><h1 className="m-0 font-heading text-[30px] font-bold text-[#26332e] dark:text-ink">{t('formUnavailable')}</h1><p className="mb-[5px] text-[13px] text-muted">{error || 'Form not found.'}</p><Link className="inline-flex min-h-[42px] items-center justify-center rounded-[9px] border border-line bg-paper px-4 text-sm font-semibold text-ink hover:bg-[#fbfcfb] dark:hover:bg-[#28332d]" to="/">{t('workspace')}</Link></div>
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  }

  return (
    <section>
      <div className="mb-6 flex items-center gap-2.5 text-[11px] text-[#a0a9a4]"><Link className="inline-flex items-center gap-1.5 text-[#6f7b75] hover:text-green" to={ownerId ? `/forms/${form.formID}?ownerId=${encodeURIComponent(ownerId)}` : `/forms/${form.formID}`}><ArrowLeft size={15} /> {t('backToForm')}</Link><span>/</span><span>{form.name}</span></div>
      <header className="my-6 flex items-start justify-between gap-5 max-[560px]:flex-col">
        <div><p className="text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('responseAnalytics')}</p><h1 className="my-[7px] text-[29px] tracking-[-0.7px] text-ink">{form.name}</h1><p className="text-sm text-muted">{form.description || t('responsesHint')}</p></div>
        <span className="grid min-w-[110px] rounded-[11px] border border-line bg-paper px-5 py-[15px] text-center dark:border-[#303b35] dark:bg-[#1c2420] max-[560px]:w-full max-[560px]:text-left"><strong className="text-2xl text-green dark:text-[#81b99b]">{submissions.length}</strong><small className="text-[11px] text-muted">{t('submissions')}</small></span>
      </header>
      <div className="mb-[18px] grid grid-cols-2 gap-[15px] max-[560px]:grid-cols-1">
        <article className="grid gap-2 rounded-xl border border-line bg-paper px-5 py-[18px] dark:border-[#303b35] dark:bg-[#1c2420]"><span className="text-[13px] text-muted">{t('totalSubmissions')}</span><strong className="text-[26px] text-ink dark:text-[#e5ece8]">{submissions.length}</strong></article>
        <article className="grid gap-2 rounded-xl border border-line bg-paper px-5 py-[18px] dark:border-[#303b35] dark:bg-[#1c2420]"><span className="text-[13px] text-muted">{t('completedAnswers')}</span><strong className="text-[26px] text-ink dark:text-[#e5ece8]">{fieldCounts.reduce((sum, count) => sum + count, 0)}</strong></article>
      </div>
      <div className="mb-[18px] grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
        <section className="min-w-0 rounded-xl border border-line bg-paper p-5 dark:border-[#303b35] dark:bg-[#1c2420]">
          <h2 className="mb-[18px] text-base text-ink">{t('submissionTrend')}</h2>
          <div className="relative h-[245px] max-[760px]:h-[220px]"><Line data={{ labels: trend.labels, datasets: [{ label: t('submissions'), data: trend.values, borderColor: '#265b4c', backgroundColor: 'rgba(38, 91, 76, 0.13)', fill: true, tension: 0.35 }] }} options={chartOptions} /></div>
        </section>
        <section className="min-w-0 rounded-xl border border-line bg-paper p-5 dark:border-[#303b35] dark:bg-[#1c2420]">
          <h2 className="mb-[18px] text-base text-ink">{t('answerCounts')}</h2>
          <div className="relative h-[245px] max-[760px]:h-[220px]"><Bar data={{ labels: fields.map((field) => field.label || t('answer')), datasets: [{ label: t('responses'), data: fieldCounts, backgroundColor: '#75a68c', borderRadius: 5 }] }} options={chartOptions} /></div>
        </section>
      </div>
      <section className="min-w-0 rounded-xl border border-line bg-paper p-5 dark:border-[#303b35] dark:bg-[#1c2420]">
        <div className="flex items-center justify-between"><div><h2 className="mb-1">{t('submissionTable')}</h2><p className="mb-4 text-xs text-muted">{submissions.length} {t('responseCount')}</p></div></div>
        {submissions.length === 0 ? (
          <div className="py-6 text-center"><h3 className="mb-1.5 text-[15px] text-ink">{t('noSubmissions')}</h3><p className="text-[13px] text-muted">{t('responsesHint')}</p></div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full border-collapse text-left text-xs text-ink">
              <thead><tr><th className="min-w-[140px] border-b border-line bg-canvas px-[14px] py-3 font-semibold text-muted dark:bg-[#222c26]">{t('submittedAt')}</th>{fields.map((field, index) => <th className="min-w-[140px] border-b border-line bg-canvas px-[14px] py-3 font-semibold text-muted dark:bg-[#222c26]" key={fieldId(field, index)}>{field.label}</th>)}</tr></thead>
              <tbody>
                {submissions.map((submission) => {
                  const answers = answerMap(submission.answers)
                  return (
                    <tr key={submission._id} className="[&:last-child>td]:border-b-0">
                      <td className="min-w-[140px] border-b border-line px-[14px] py-3 align-middle">{new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(submission.createdAt))}</td>
                      {fields.map((field) => {
                        const index = form.inputs.indexOf(field)
                        const value = answers[fieldId(field, index)]
                        const image = typeof value === 'string' && value.startsWith('data:image/')
                        return <td className="min-w-[140px] border-b border-line px-[14px] py-3 align-middle" key={fieldId(field, index)}>{image ? <a href={value} target="_blank" rel="noreferrer"><img className="h-12 w-[62px] rounded-[5px] object-cover" src={value} alt={field.label || t('image')} /></a> : value === undefined || value === '' ? '—' : displayAnswer(value)}</td>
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

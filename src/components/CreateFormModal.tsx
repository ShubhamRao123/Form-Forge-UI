import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { createForm } from '../api/forms'
import { useTranslation } from '../context/i18n-context'
import type { FormInput, FormRecord } from '../types'
import { Modal } from './Modal'

interface CreateFormModalProps {
  folderId?: string
  onClose: () => void
  onCreated: (form: FormRecord) => void
}

interface QuestionDraft {
  id: number
  label: string
  type: 'short' | 'long' | 'email'
  required: boolean
}

export function CreateFormModal({ folderId, onClose, onCreated }: CreateFormModalProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState<QuestionDraft[]>([])
  const [nextId, setNextId] = useState(1)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function addQuestion() {
    setQuestions((current) => [...current, { id: nextId, label: '', type: 'short', required: false }])
    setNextId((current) => current + 1)
  }

  function updateQuestion(id: number, patch: Partial<QuestionDraft>) {
    setQuestions((current) => current.map((question) => question.id === id ? { ...question, ...patch } : question))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const missingLabel = questions.some((question) => !question.label.trim())
    if (missingLabel) {
      setError(t('labelRequired'))
      return
    }
    setError('')
    setSaving(true)
    const inputs: FormInput[] = questions.map((question) => ({
      type: question.type === 'long' ? 'Textarea' : 'TextInput',
      label: question.label.trim(),
      inputType: question.type === 'email' ? 'email' : 'text',
      required: question.required,
    }))
    try {
      const form = await createForm({
        name: name.trim(),
        description: description.trim(),
        inputs,
        status: 'draft',
      }, folderId)
      onCreated(form)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('formCreateFailed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={t('createFormTitle')} description={folderId ? t('createFormInFolder') : t('createFormInWorkspace')} onClose={onClose}>
      <form className="grid gap-[14px]" onSubmit={handleSubmit}>
        <label className="grid gap-[7px] text-[11px] font-semibold text-[#4a554e]">{t('formName')}
          <input className="min-h-[41px] w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-xs font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" autoFocus required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder={t('formNamePlaceholder')} />
        </label>
        <label className="grid gap-[7px] text-[11px] font-semibold text-[#4a554e]">{t('description')} <span className="ml-[3px] text-[9px] font-normal text-[#a1a9a4]">{t('optional')}</span>
          <textarea className="w-full rounded-lg border border-[#e1e6e1] bg-white px-3 py-2.5 text-xs font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" maxLength={1000} rows={2} value={description} onChange={(event) => setDescription(event.target.value)} placeholder={t('descriptionPlaceholder')} />
        </label>
        <div className="grid max-h-[240px] gap-[10px] overflow-y-auto">
          {questions.map((question, index) => (
            <div className="grid gap-[9px] rounded-[9px] border border-[#e8ece8] bg-[#fbfcfa] p-3 dark:border-[#303b35] dark:bg-[#1c2420]" key={question.id}>
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#77827b]"><span>{t('question')} {index + 1}</span><button type="button" className="grid size-[26px] place-items-center rounded-md border-0 bg-transparent text-[#a3aaa5] hover:bg-[#fbefed] hover:text-[#a34f45]" aria-label={`${t('removeQuestion')} ${index + 1}`} onClick={() => setQuestions((current) => current.filter((item) => item.id !== question.id))}><Trash2 size={15} /></button></div>
              <input className="min-h-9 w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-xs text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" aria-label={`${t('question')} ${index + 1}`} value={question.label} onChange={(event) => updateQuestion(question.id, { label: event.target.value })} placeholder={t('questionPlaceholder')} />
              <div className="flex items-center justify-between gap-3">
                <select className="min-h-8 w-auto rounded-lg border border-[#e1e6e1] bg-white px-3 pr-7 text-[10px] text-[#68746d] focus:border-[#95b7a3] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" aria-label={`${t('question')} ${index + 1} ${t('answerType')}`} value={question.type} onChange={(event) => updateQuestion(question.id, { type: event.target.value as QuestionDraft['type'] })}>
                  <option value="short">{t('shortAnswer')}</option>
                  <option value="long">{t('longAnswer')}</option>
                  <option value="email">{t('email')}</option>
                </select>
                <label className="inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] text-[#7c8780]"><input className="accent-green" type="checkbox" checked={question.required} onChange={(event) => updateQuestion(question.id, { required: event.target.checked })} /> {t('required')}</label>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="inline-flex min-h-[35px] w-fit items-center justify-center gap-2 rounded-[9px] border border-line bg-paper px-4 text-[11px] font-semibold text-ink hover:border-[#b7c8c0] hover:bg-[#fbfcfb] dark:hover:bg-[#28332d]" onClick={addQuestion}><Plus size={16} /> {t('addQuestion')}</button>
        {error && <p className="m-0 text-[11px] leading-6 text-[#a34f45]" role="alert">{error}</p>}
        <div className="mt-0.5 flex justify-end gap-2 border-t border-[#eff1ef] pt-[14px] dark:border-[#303b35]">
          <button type="button" className="inline-flex min-h-[37px] items-center justify-center gap-2 rounded-[9px] px-4 text-[11px] font-semibold text-green hover:bg-green-soft dark:hover:bg-green-soft" onClick={onClose}>{t('cancel')}</button>
          <button type="submit" className="inline-flex min-h-[37px] items-center justify-center gap-2 rounded-[9px] bg-green px-4 text-[11px] font-semibold text-white shadow-[0_3px_8px_rgba(38,91,76,0.14)] hover:bg-green-dark disabled:cursor-not-allowed disabled:opacity-60" disabled={saving}>{saving ? t('creating') : t('createFormSubmit')}</button>
        </div>
      </form>
    </Modal>
  )
}
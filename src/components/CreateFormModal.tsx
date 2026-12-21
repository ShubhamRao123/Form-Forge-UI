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
      <form className="modal-form form-builder" onSubmit={handleSubmit}>
        <label className="field-label">{t('formName')}
          <input autoFocus required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder={t('formNamePlaceholder')} />
        </label>
        <label className="field-label">{t('description')} <span className="optional-label">{t('optional')}</span>
          <textarea maxLength={1000} rows={2} value={description} onChange={(event) => setDescription(event.target.value)} placeholder={t('descriptionPlaceholder')} />
        </label>
        <div className="question-list">
          {questions.map((question, index) => (
            <div className="question-draft" key={question.id}>
              <div className="question-title-row"><span>{t('question')} {index + 1}</span><button type="button" className="text-icon-button" aria-label={`${t('removeQuestion')} ${index + 1}`} onClick={() => setQuestions((current) => current.filter((item) => item.id !== question.id))}><Trash2 size={15} /></button></div>
              <input aria-label={`${t('question')} ${index + 1}`} value={question.label} onChange={(event) => updateQuestion(question.id, { label: event.target.value })} placeholder={t('questionPlaceholder')} />
              <div className="question-options">
                <select aria-label={`${t('question')} ${index + 1} ${t('answerType')}`} value={question.type} onChange={(event) => updateQuestion(question.id, { type: event.target.value as QuestionDraft['type'] })}>
                  <option value="short">{t('shortAnswer')}</option>
                  <option value="long">{t('longAnswer')}</option>
                  <option value="email">{t('email')}</option>
                </select>
                <label className="checkbox-label"><input type="checkbox" checked={question.required} onChange={(event) => updateQuestion(question.id, { required: event.target.checked })} /> {t('required')}</label>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="button button-outline add-question" onClick={addQuestion}><Plus size={16} /> {t('addQuestion')}</button>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>{t('cancel')}</button>
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? t('creating') : t('createFormSubmit')}</button>
        </div>
      </form>
    </Modal>
  )
}
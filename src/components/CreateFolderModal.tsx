import { useState } from 'react'
import { createFolder } from '../api/forms'
import { useTranslation } from '../context/i18n-context'
import { Modal } from './Modal'

interface CreateFolderModalProps {
  onClose: () => void
  onCreated: () => void
}

export function CreateFolderModal({ onClose, onCreated }: CreateFolderModalProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await createFolder(name.trim(), description.trim())
      onCreated()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('folderCreateFailed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={t('createFolderTitle')} description={t('createFolderDescription')} onClose={onClose}>
      <form className="modal-form" onSubmit={handleSubmit}>
        <label className="field-label">{t('folderName')}
          <input autoFocus required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder={t('folderNamePlaceholder')} />
        </label>
        <label className="field-label">{t('description')} <span className="optional-label">{t('optional')}</span>
          <textarea maxLength={500} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder={t('folderDescriptionPlaceholder')} />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>{t('cancel')}</button>
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? t('creating') : t('createFolderSubmit')}</button>
        </div>
      </form>
    </Modal>
  )
}
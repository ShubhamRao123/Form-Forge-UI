import { useState } from 'react'
import { createFolder } from '../api/forms'
import { Modal } from './Modal'

interface CreateFolderModalProps {
  onClose: () => void
  onCreated: () => void
}

export function CreateFolderModal({ onClose, onCreated }: CreateFolderModalProps) {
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
      setError(reason instanceof Error ? reason.message : 'Could not create folder.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Create a folder" description="Keep related forms together." onClose={onClose}>
      <form className="modal-form" onSubmit={handleSubmit}>
        <label className="field-label">Folder name
          <input autoFocus required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Customer research" />
        </label>
        <label className="field-label">Description <span className="optional-label">Optional</span>
          <textarea maxLength={500} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What are you organizing here?" />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Creating…' : 'Create folder'}</button>
        </div>
      </form>
    </Modal>
  )
}
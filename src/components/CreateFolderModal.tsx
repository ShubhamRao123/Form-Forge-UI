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
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <label className="grid gap-[7px] text-[11px] font-semibold text-[#4a554e]">{t('folderName')}
          <input className="min-h-[41px] w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-xs font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" autoFocus required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder={t('folderNamePlaceholder')} />
        </label>
        <label className="grid gap-[7px] text-[11px] font-semibold text-[#4a554e]">{t('description')} <span className="ml-[3px] text-[9px] font-normal text-[#a1a9a4]">{t('optional')}</span>
          <textarea className="w-full rounded-lg border border-[#e1e6e1] bg-white px-3 py-2.5 text-xs font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" maxLength={500} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder={t('folderDescriptionPlaceholder')} />
        </label>
        {error && <p className="m-0 text-[11px] leading-6 text-[#a34f45]" role="alert">{error}</p>}
        <div className="mt-0.5 flex justify-end gap-2 border-t border-[#eff1ef] pt-[14px] dark:border-line">
          <button type="button" className="inline-flex min-h-[37px] items-center justify-center gap-2 rounded-[9px] px-4 text-[11px] font-semibold text-green hover:bg-green-soft dark:hover:bg-green-soft" onClick={onClose}>{t('cancel')}</button>
          <button type="submit" className="inline-flex min-h-[37px] items-center justify-center gap-2 rounded-[9px] bg-green px-4 text-[11px] font-semibold text-white shadow-[0_3px_8px_rgba(38,91,76,0.14)] hover:bg-green-dark disabled:cursor-not-allowed disabled:opacity-60" disabled={saving}>{saving ? t('creating') : t('createFolderSubmit')}</button>
        </div>
      </form>
    </Modal>
  )
}
import { X } from 'lucide-react'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from '../context/i18n-context'

interface ModalProps {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, description, onClose, children }: ModalProps) {
  const { t } = useTranslation()
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-10 grid place-items-center overflow-y-auto bg-[rgba(28,38,33,0.35)] p-6 backdrop-blur-[3px] max-[620px]:items-end max-[620px]:p-0" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="max-h-[min(90vh,800px)] w-[min(100%,495px)] overflow-y-auto rounded-[15px] border border-white/60 bg-white p-6 shadow-[var(--shadow)] dark:border-[#303b35] dark:bg-[#1c2420] max-[620px]:w-full max-[620px]:max-h-[92vh] max-[620px]:rounded-t-2xl max-[620px]:px-[18px] max-[620px]:py-[21px]" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="mb-[22px] flex items-start justify-between gap-4">
          <div>
            <h2 className="m-0 font-heading text-xl tracking-[-0.5px] text-[#303b35] dark:text-[#e5ece8]" id="modal-title">{title}</h2>
            {description && <p className="mt-1.5 text-[11px] text-[#8b948f]">{description}</p>}
          </div>
          <button className="grid size-[34px] place-items-center rounded-lg border-0 bg-transparent text-[#7b8581] hover:bg-[#f1f3f0] hover:text-ink" aria-label={t('closeDialog')} onClick={onClose}><X size={19} /></button>
        </div>
        {children}
      </section>
    </div>
  )
}
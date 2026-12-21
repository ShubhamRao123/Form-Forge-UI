import { Sparkles } from 'lucide-react'

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand-mark${compact ? ' brand-mark-compact' : ''}`}>
      <span className="brand-icon"><Sparkles size={18} strokeWidth={2.2} /></span>
      {!compact && <span>formforge</span>}
    </span>
  )
}
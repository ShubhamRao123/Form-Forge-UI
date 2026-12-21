import { Sparkles } from 'lucide-react'

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-[9px] font-extrabold tracking-[-0.65px] text-[17px] text-[#242c2a] dark:text-[#e5ece8]">
      <span className="grid size-[30px] place-items-center rounded-[9px] bg-green text-white"><Sparkles size={18} strokeWidth={2.2} /></span>
      {!compact && <span>formforge</span>}
    </span>
  )
}
import { Edit3 } from 'lucide-react';

export default function PlaceholderSlot({ label = 'Apni Yaad Yahan Likhna', text, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-dashed border-[#D8BC91] bg-[#FFF8F0]/90 px-4 py-3 text-left ${className}`}
    >
      <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#B59564] uppercase">
        <Edit3 className="h-3 w-3" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <p className="text-xs leading-relaxed italic text-[#6A5D63] sm:text-sm">{text}</p>
    </div>
  );
}

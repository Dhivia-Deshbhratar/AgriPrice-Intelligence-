import { Info } from 'lucide-react';
import {
  getSourceBadgeForDate,
  REFERENCE_DATE_LABEL,
  REFERENCE_HISTORY_BADGE,
} from '../data/agriData';

interface SourceBadgeProps {
  variant?: 'current' | 'history';
  dateLabel?: string;
  compact?: boolean;
  className?: string;
}

export function SourceBadge({
  variant = 'current',
  dateLabel = REFERENCE_DATE_LABEL,
  compact = false,
  className = '',
}: SourceBadgeProps) {
  const text =
    variant === 'history' ? REFERENCE_HISTORY_BADGE : getSourceBadgeForDate(dateLabel);

  return (
    <div
      className={`inline-flex items-start sm:items-center gap-1.5 rounded border border-[#D4DDD3] bg-[#F2F5F0] px-2 py-1 text-[11px] leading-snug text-[#3D4E42] ${className}`}
      role="note"
      aria-label={text}
    >
      <Info className="h-3.5 w-3.5 shrink-0 text-[#15613B] mt-0.5 sm:mt-0" aria-hidden="true" />
      <span className={compact ? 'truncate max-w-[260px] sm:max-w-none' : ''}>{text}</span>
    </div>
  );
}

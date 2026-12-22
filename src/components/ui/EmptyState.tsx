import React from 'react';
import {Plus} from 'lucide-react';

interface EmptyStateProps {
  description: string;
  actionLabel: string;
  onAction: () => void;
  buttonClassName?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  description,
  actionLabel,
  onAction,
  buttonClassName = 'bg-[#0F766E] hover:bg-[#115E59]',
}) => {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-7 text-center shadow-xs">
      <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-600">{description}</p>
      <button
        type="button"
        onClick={onAction}
        className={`mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] whitespace-nowrap ${buttonClassName}`}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        {actionLabel}
      </button>
    </div>
  );
};

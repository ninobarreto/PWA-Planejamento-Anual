import React from 'react';
import {AlertCircle, ArrowRight} from 'lucide-react';
import {NextStep} from '../../types/planner';
import {formatDateBR} from '../../utils/format';

interface ItemNextStepLineProps {
  nextStep?: NextStep;
  completed?: boolean;
  /** True when the item already has its own primary scheduled date (e.g. exam date, event date) */
  hasPrimaryDate?: boolean;
}

export function isItemPendingWithoutDate(
  nextStep: NextStep | undefined,
  completed: boolean,
  hasPrimaryDate = false,
): boolean {
  if (completed) {
    // Only pending if user explicitly wrote a next step without a date
    return Boolean(nextStep?.description.trim() && !nextStep.date);
  }
  const hasNextDate = Boolean(nextStep?.date);
  if (nextStep?.description.trim() && !hasNextDate) {
    return true;
  }
  return !hasNextDate && !hasPrimaryDate;
}

export const ItemNextStepLine: React.FC<ItemNextStepLineProps> = ({
  nextStep,
  completed = false,
  hasPrimaryDate = false,
}) => {
  const pendingNoDate = isItemPendingWithoutDate(nextStep, completed, hasPrimaryDate);
  const desc = nextStep?.description?.trim() ?? '';
  const date = nextStep?.date ?? '';

  if (!desc && !date && !pendingNoDate) {
    return null;
  }

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-xs">
      {desc ? (
        <span className="inline-flex items-center gap-1.5 text-slate-700">
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-slate-800">Próximo passo:</strong> {desc}
            {date ? (
              <span className="text-slate-500 tabular-nums"> · {formatDateBR(date)}</span>
            ) : null}
          </span>
        </span>
      ) : date ? (
        <span className="inline-flex items-center gap-1.5 text-slate-600 tabular-nums">
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
          <span>Próximo passo em {formatDateBR(date)}</span>
        </span>
      ) : null}

      {pendingNoDate && (
        <span className="inline-flex items-center gap-1 font-medium text-amber-800">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Pendência sem data</span>
        </span>
      )}
    </div>
  );
};

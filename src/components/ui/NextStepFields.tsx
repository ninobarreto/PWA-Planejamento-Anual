import React from 'react';
import {NextStep} from '../../types/planner';

interface NextStepFieldsProps {
  value: NextStep;
  onChange: (next: NextStep) => void;
  label?: string;
}

export const NextStepFields: React.FC<NextStepFieldsProps> = ({
  value,
  onChange,
  label = 'Próximo passo único (opcional)',
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
      <p className="text-xs font-semibold text-slate-700">{label}</p>
      <p className="mt-0.5 text-xs text-slate-500">
        Se ficar sem data, o item continua visível como pendência na tela.
      </p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-700">
            Ação
            <input
              type="text"
              value={value.description}
              onChange={(e) => onChange({...value, description: e.target.value})}
              placeholder="Ex.: Definir horário ou pesquisar opções"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
            />
          </label>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Data
            <input
              type="date"
              value={value.date}
              onChange={(e) => onChange({...value, date: e.target.value})}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

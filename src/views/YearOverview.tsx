import React, {useState} from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  HeartPulse,
  Receipt,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {createEmptyMonthlyReview} from '../store/storage';
import {AreaKey, MonthlyReview, YearData} from '../types/planner';
import {AREA_THEMES} from '../utils/areaThemes';
import {
  formatCurrencyBRL,
  formatDateBR,
  MONTHS_PT,
} from '../utils/format';
import {
  getActiveLearning,
  getAreaSummaries,
  getUpcomingBills,
  getUpcomingExams,
  getUpcomingLeisure,
} from '../utils/metrics';

interface YearOverviewProps {
  year: number;
  data: YearData;
  isYearEmpty: boolean;
  hasExamples: boolean;
  onChangeYear: (year: number) => void;
  onNavigateArea: (area: AreaKey) => void;
  onUpdateMonthlyReview: (monthKey: string, review: MonthlyReview) => void;
  onLoadExamples: () => void;
  onRemoveExamples: () => void;
}

const AREA_ICONS: Record<AreaKey, React.FC<{className?: string}>> = {
  desenvolvimento: BookOpen,
  fitness: HeartPulse,
  lazer: Compass,
  gestao: Receipt,
};

export const YearOverview: React.FC<YearOverviewProps> = ({
  year,
  data,
  isYearEmpty,
  hasExamples,
  onChangeYear,
  onNavigateArea,
  onUpdateMonthlyReview,
  onLoadExamples,
  onRemoveExamples,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<number>(() => new Date().getMonth() + 1);
  const [savedHint, setSavedHint] = useState(false);

  const areaSummaries = getAreaSummaries(data);
  const totalItems = areaSummaries.reduce((acc, a) => acc + a.totalItems, 0);
  const totalPendingNoDate = areaSummaries.reduce((acc, a) => acc + a.pendingNoDateCount, 0);

  const upcomingBills = getUpcomingBills(data);
  const upcomingExams = getUpcomingExams(data);
  const activeLearning = getActiveLearning(data);
  const upcomingLeisure = getUpcomingLeisure(data);

  const monthKey = String(selectedMonth);
  const review: MonthlyReview = data.monthlyReviews[monthKey] ?? createEmptyMonthlyReview();

  const handleReviewChange = (next: MonthlyReview) => {
    onUpdateMonthlyReview(monthKey, next);
    setSavedHint(true);
    window.setTimeout(() => setSavedHint(false), 1600);
  };

  return (
    <div className="space-y-8">
      {/* Cabeçalho do Ano em destaque */}
      <section className="rounded-2xl border border-slate-300/75 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Visão geral do ano</p>
            <div className="mt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeYear(year - 1)}
                aria-label={`Ir para ${year - 1}`}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <h1 className="px-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl tabular-nums">
                {year}
              </h1>
              <button
                type="button"
                onClick={() => onChangeYear(year + 1)}
                aria-label={`Ir para ${year + 1}`}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            {totalItems === 0 ? (
              <p className="text-sm text-slate-600">
                Seu ano começa em branco. Escolha uma área abaixo para cadastrar o primeiro item.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 tabular-nums">
                <span>
                  <strong className="font-semibold text-slate-900">{totalItems}</strong>{' '}
                  {totalItems === 1 ? 'item cadastrado' : 'itens cadastrados'}
                </span>
                {totalPendingNoDate > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-amber-800">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {totalPendingNoDate}{' '}
                      {totalPendingNoDate === 1 ? 'pendência sem data' : 'pendências sem data'}
                    </span>
                  </>
                )}
              </div>
            )}

            {isYearEmpty && (
              <button
                type="button"
                onClick={onLoadExamples}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-[#0F766E]/40 hover:bg-[#F0FDFA] hover:text-[#0F766E] whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Carregar itens [Exemplo] para explorar
              </button>
            )}

            {hasExamples && (
              <button
                type="button"
                onClick={onRemoveExamples}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remover apenas itens [Exemplo]
              </button>
            )}
          </div>
        </div>
      </section>

      {/* As 4 áreas com progresso simples */}
      <section aria-labelledby="sec-areas-title">
        <div className="mb-3.5 flex items-baseline justify-between gap-2">
          <h2 id="sec-areas-title" className="text-lg font-bold text-slate-900">
            Áreas do ano
          </h2>
          <span className="text-xs text-slate-500">Toque em uma área para abrir</span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {areaSummaries.map((area) => {
            const Icon = AREA_ICONS[area.key];
            const theme = AREA_THEMES[area.key];
            return (
              <button
                key={area.key}
                type="button"
                onClick={() => onNavigateArea(area.key)}
                className={`group flex min-h-[136px] flex-col justify-between rounded-2xl border p-4 text-left shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${theme.cardSurface} ${theme.cardBorder} ${theme.cardHover}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${theme.iconBg} ${theme.iconText}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className={`text-xs font-semibold tabular-nums ${theme.accentText}`}>
                    {area.totalItems} {area.totalItems === 1 ? 'item' : 'itens'}
                  </span>
                </div>

                <div className="mt-4">
                  <h3 className="text-base font-bold text-slate-900">{area.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-600 tabular-nums">{area.summaryLine}</p>

                  <div
                    className={`mt-3 h-1.5 w-full overflow-hidden rounded-full ${theme.barTrack}`}
                    role="progressbar"
                    aria-valuenow={area.progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progresso de ${area.title}`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${theme.barBg}`}
                      style={{width: `${area.progressPercent}%`}}
                    />
                  </div>

                  {area.pendingNoDateCount > 0 && (
                    <p className="mt-2 flex items-center gap-1 text-xs font-medium text-amber-800 tabular-nums">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {area.pendingNoDateCount} sem data
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Próximos compromissos do ano num olhar só */}
      <section aria-labelledby="sec-upcoming-title">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <h2 id="sec-upcoming-title" className="text-lg font-bold text-slate-900">
            Próximos compromissos do ano
          </h2>
          <CalendarDays className="h-4 w-4 text-slate-400" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Próximos vencimentos */}
          <div className="rounded-2xl border border-slate-300/75 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">Próximos vencimentos</h3>
              <button
                type="button"
                onClick={() => onNavigateArea('gestao')}
                className={`min-h-[36px] px-1 text-xs font-semibold hover:underline whitespace-nowrap ${AREA_THEMES.gestao.accentText}`}
              >
                Abrir Gestão
              </button>
            </div>
            {upcomingBills.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Nenhuma conta pendente cadastrada. Quando cadastrar em Gestão pessoal, os
                vencimentos aparecem aqui.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {upcomingBills.map(({bill, status}) => (
                  <li key={bill.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{bill.name}</p>
                      <p
                        className={`text-xs tabular-nums ${
                          status.tone === 'overdue'
                            ? 'font-semibold text-red-700'
                            : status.tone === 'soon'
                              ? 'font-semibold text-amber-800'
                              : 'text-slate-500'
                        }`}
                      >
                        {status.label}
                        {bill.recurring ? ' · Recorrente' : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-slate-900 tabular-nums">
                      {formatCurrencyBRL(bill.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Próximas consultas e exames */}
          <div className="rounded-2xl border border-slate-300/75 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">Próximas consultas e exames</h3>
              <button
                type="button"
                onClick={() => onNavigateArea('fitness')}
                className={`min-h-[36px] px-1 text-xs font-semibold hover:underline whitespace-nowrap ${AREA_THEMES.fitness.accentText}`}
              >
                Abrir Fitness
              </button>
            </div>
            {upcomingExams.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Nenhuma consulta ou retorno agendado. Cadastre em Fitness para acompanhar aqui.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {upcomingExams.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
                      <p className="truncate text-xs text-slate-500">{item.subtitle}</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-slate-700 tabular-nums">
                      {formatDateBR(item.date)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Leitura ou curso em andamento */}
          <div className="rounded-2xl border border-slate-300/75 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">Leitura ou curso em andamento</h3>
              <button
                type="button"
                onClick={() => onNavigateArea('desenvolvimento')}
                className={`min-h-[36px] px-1 text-xs font-semibold hover:underline whitespace-nowrap ${AREA_THEMES.desenvolvimento.accentText}`}
              >
                Abrir Desenv.
              </button>
            </div>
            {activeLearning.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Nenhuma leitura ou curso em andamento agora. Marque um item como Lendo ou Em
                andamento.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {activeLearning.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
                      <p className="truncate text-xs text-slate-500">
                        {item.kind} · {item.subtitle}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Próxima viagem ou programa de lazer */}
          <div className="rounded-2xl border border-slate-300/75 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Próxima viagem ou programa de lazer
              </h3>
              <button
                type="button"
                onClick={() => onNavigateArea('lazer')}
                className={`min-h-[36px] px-1 text-xs font-semibold hover:underline whitespace-nowrap ${AREA_THEMES.lazer.accentText}`}
              >
                Abrir Lazer
              </button>
            </div>
            {upcomingLeisure.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Nenhuma viagem ou programa marcado ainda. Planeje com antecedência na aba Lazer.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {upcomingLeisure.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
                      <p className="truncate text-xs text-slate-500">
                        {item.kind} · {item.subtitle}
                      </p>
                    </div>
                    {item.date ? (
                      <span className="shrink-0 text-xs font-semibold text-slate-700 tabular-nums">
                        {formatDateBR(item.date)}
                      </span>
                    ) : (
                      <span className="shrink-0 text-xs font-medium text-amber-800">Sem data</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Revisão do mês */}
      <section
        aria-labelledby="sec-review-title"
        className="rounded-2xl border border-slate-300/75 bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="sec-review-title" className="text-lg font-bold text-slate-900">
              Revisão do mês
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Registre o balanço do mês e defina um próximo passo único por área.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {savedHint && (
              <span className="text-xs font-medium text-[#0F766E]" role="status">
                Salvo neste aparelho
              </span>
            )}
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="sr-only">Mês da revisão</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-[#0F766E] focus:outline-none"
              >
                {MONTHS_PT.map((label, idx) => (
                  <option key={label} value={idx + 1}>
                    {label} de {year}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-800">
            O que aconteceu
            <textarea
              rows={3}
              value={review.happened}
              onChange={(e) => handleReviewChange({...review, happened: e.target.value})}
              placeholder="Conquistas, avanços ou fatos marcantes do mês..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-sm font-medium text-slate-800">
            O que não aconteceu
            <textarea
              rows={3}
              value={review.didNotHappen}
              onChange={(e) => handleReviewChange({...review, didNotHappen: e.target.value})}
              placeholder="O que ficou pendente ou precisou ser adiado..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-5 border-t border-slate-200 pt-5">
          <h3 className="text-sm font-bold text-slate-900">Um próximo passo único por área</h3>
          <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {(
              [
                ['desenvolvimento', 'Desenvolvimento pessoal'],
                ['fitness', 'Fitness'],
                ['lazer', 'Lazer'],
                ['gestao', 'Gestão pessoal'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className={`block text-xs font-semibold ${AREA_THEMES[key].accentText}`}
              >
                {label}
                <input
                  type="text"
                  value={review.nextSteps[key]}
                  onChange={(e) =>
                    handleReviewChange({
                      ...review,
                      nextSteps: {...review.nextSteps, [key]: e.target.value},
                    })
                  }
                  placeholder="Próximo passo concreto para o mês seguinte"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
                />
              </label>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

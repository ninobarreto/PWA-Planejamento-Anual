import React, {useState} from 'react';
import {Check, Pencil, Plus, Trash2, X} from 'lucide-react';
import {WeightChart} from '../components/fitness/WeightChart';
import {EmptyState} from '../components/ui/EmptyState';
import {
  isItemPendingWithoutDate,
  ItemNextStepLine,
} from '../components/ui/ItemNextStepLine';
import {ModalSheet} from '../components/ui/ModalSheet';
import {NextStepFields} from '../components/ui/NextStepFields';
import {
  ChecklistItem,
  ExamItem,
  NextStep,
  NutritionItem,
  SportGoalItem,
  WeightEntry,
} from '../types/planner';
import {AREA_THEMES} from '../utils/areaThemes';
import {formatDateBR, generateId, getTodayISO, parseNumberInput} from '../utils/format';

interface FitnessViewProps {
  sportGoals: SportGoalItem[];
  weights: WeightEntry[];
  exams: ExamItem[];
  nutrition: NutritionItem[];
  onSaveSportGoal: (item: SportGoalItem) => void;
  onDeleteSportGoal: (item: SportGoalItem) => void;
  onSaveWeight: (item: WeightEntry) => void;
  onDeleteWeight: (item: WeightEntry) => void;
  onSaveExam: (item: ExamItem) => void;
  onDeleteExam: (item: ExamItem) => void;
  onSaveNutrition: (item: NutritionItem) => void;
  onDeleteNutrition: (item: NutritionItem) => void;
}

type FitnessSection = 'esporte' | 'peso' | 'exames' | 'alimentacao';
const EMPTY_NEXT_STEP: NextStep = {description: '', date: ''};

export const FitnessView: React.FC<FitnessViewProps> = ({
  sportGoals,
  weights,
  exams,
  nutrition,
  onSaveSportGoal,
  onDeleteSportGoal,
  onSaveWeight,
  onDeleteWeight,
  onSaveExam,
  onDeleteExam,
  onSaveNutrition,
  onDeleteNutrition,
}) => {
  const [section, setSection] = useState<FitnessSection>('esporte');
  const [onlyPendingNoDate, setOnlyPendingNoDate] = useState(false);

  // Sport goal modal
  const [sportOpen, setSportOpen] = useState(false);
  const [editingSport, setEditingSport] = useState<SportGoalItem | null>(null);
  const [sModality, setSModality] = useState('');
  const [sFreq, setSFreq] = useState('');
  const [sGoal, setSGoal] = useState('');
  const [sAchieved, setSAchieved] = useState(false);
  const [sNextStep, setSNextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [sErr, setSErr] = useState('');

  // Weight modal
  const [weightOpen, setWeightOpen] = useState(false);
  const [editingWeight, setEditingWeight] = useState<WeightEntry | null>(null);
  const [wDate, setWDate] = useState(getTodayISO());
  const [wValue, setWValue] = useState('');
  const [wNote, setWNote] = useState('');
  const [wNextStep, setWNextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [wErr, setWErr] = useState('');

  // Exam modal
  const [examOpen, setExamOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<ExamItem | null>(null);
  const [eType, setEType] = useState('');
  const [eDate, setEDate] = useState('');
  const [eLocation, setELocation] = useState('');
  const [eResult, setEResult] = useState('');
  const [eReturn, setEReturn] = useState('');
  const [eNextStep, setENextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [eErr, setEErr] = useState('');

  // Nutrition modal
  const [nutriOpen, setNutriOpen] = useState(false);
  const [editingNutri, setEditingNutri] = useState<NutritionItem | null>(null);
  const [nPlan, setNPlan] = useState('');
  const [nItems, setNItems] = useState<ChecklistItem[]>([]);
  const [nNewItemText, setNNewItemText] = useState('');
  const [nNextStep, setNNextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [nErr, setNErr] = useState('');

  const openSportForm = (item?: SportGoalItem) => {
    setSErr('');
    if (item) {
      setEditingSport(item);
      setSModality(item.modality);
      setSFreq(item.weeklyFrequency);
      setSGoal(item.measurableGoal);
      setSAchieved(item.achieved);
      setSNextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingSport(null);
      setSModality('');
      setSFreq('');
      setSGoal('');
      setSAchieved(false);
      setSNextStep(EMPTY_NEXT_STEP);
    }
    setSportOpen(true);
  };

  const handleSportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sModality.trim()) {
      setSErr('Informe a modalidade.');
      return;
    }
    onSaveSportGoal({
      id: editingSport?.id ?? generateId(),
      modality: sModality.trim(),
      weeklyFrequency: sFreq.trim(),
      measurableGoal: sGoal.trim(),
      achieved: sAchieved,
      nextStep: {description: sNextStep.description.trim(), date: sNextStep.date},
      isExample: editingSport?.isExample,
    });
    setSportOpen(false);
  };

  const openWeightForm = (item?: WeightEntry) => {
    setWErr('');
    if (item) {
      setEditingWeight(item);
      setWDate(item.date);
      setWValue(String(item.weightKg).replace('.', ','));
      setWNote(item.note);
      setWNextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingWeight(null);
      setWDate(getTodayISO());
      setWValue('');
      setWNote('');
      setWNextStep(EMPTY_NEXT_STEP);
    }
    setWeightOpen(true);
  };

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseNumberInput(wValue);
    if (!wDate) {
      setWErr('Informe a data do registro.');
      return;
    }
    if (num === null || num <= 0 || num > 400) {
      setWErr('Informe um peso válido em kg.');
      return;
    }
    onSaveWeight({
      id: editingWeight?.id ?? generateId(),
      date: wDate,
      weightKg: Number(num.toFixed(1)),
      note: wNote.trim(),
      nextStep: {description: wNextStep.description.trim(), date: wNextStep.date},
      isExample: editingWeight?.isExample,
    });
    setWeightOpen(false);
  };

  const openExamForm = (item?: ExamItem) => {
    setEErr('');
    if (item) {
      setEditingExam(item);
      setEType(item.type);
      setEDate(item.date);
      setELocation(item.location);
      setEResult(item.resultNote);
      setEReturn(item.nextReturnDate);
      setENextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingExam(null);
      setEType('');
      setEDate('');
      setELocation('');
      setEResult('');
      setEReturn('');
      setENextStep(EMPTY_NEXT_STEP);
    }
    setExamOpen(true);
  };

  const handleExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eType.trim()) {
      setEErr('Informe o tipo de exame ou consulta.');
      return;
    }
    onSaveExam({
      id: editingExam?.id ?? generateId(),
      type: eType.trim(),
      date: eDate,
      location: eLocation.trim(),
      resultNote: eResult.trim(),
      nextReturnDate: eReturn,
      nextStep: {description: eNextStep.description.trim(), date: eNextStep.date},
      isExample: editingExam?.isExample,
    });
    setExamOpen(false);
  };

  const openNutriForm = (item?: NutritionItem) => {
    setNErr('');
    setNNewItemText('');
    if (item) {
      setEditingNutri(item);
      setNPlan(item.weeklyPlan);
      setNItems(item.items);
      setNNextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingNutri(null);
      setNPlan('');
      setNItems([]);
      setNNextStep(EMPTY_NEXT_STEP);
    }
    setNutriOpen(true);
  };

  const addDraftNutriItem = () => {
    if (!nNewItemText.trim()) return;
    setNItems((prev) => [...prev, {id: generateId(), text: nNewItemText.trim(), done: false}]);
    setNNewItemText('');
  };

  const handleNutriSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nPlan.trim()) {
      setNErr('Descreva o hábito ou plano da semana.');
      return;
    }
    const finalItems = nNewItemText.trim()
      ? [...nItems, {id: generateId(), text: nNewItemText.trim(), done: false}]
      : nItems;

    onSaveNutrition({
      id: editingNutri?.id ?? generateId(),
      weeklyPlan: nPlan.trim(),
      items: finalItems,
      nextStep: {description: nNextStep.description.trim(), date: nNextStep.date},
      isExample: editingNutri?.isExample,
    });
    setNutriOpen(false);
  };

  const toggleNutritionChecklist = (nutri: NutritionItem, checkId: string) => {
    onSaveNutrition({
      ...nutri,
      items: nutri.items.map((it) => (it.id === checkId ? {...it, done: !it.done} : it)),
    });
  };

  const primaryAddAction = () => {
    if (section === 'esporte') openSportForm();
    else if (section === 'peso') openWeightForm();
    else if (section === 'exames') openExamForm();
    else openNutriForm();
  };

  const primaryAddLabel: Record<FitnessSection, string> = {
    esporte: 'Nova meta',
    peso: 'Registrar peso',
    exames: 'Novo exame',
    alimentacao: 'Novo hábito',
  };

  const sortedWeights = [...weights].sort((a, b) => b.date.localeCompare(a.date));

  const filteredSports = onlyPendingNoDate
    ? sportGoals.filter((s) => isItemPendingWithoutDate(s.nextStep, s.achieved, false))
    : sportGoals;

  const filteredExams = onlyPendingNoDate
    ? exams.filter((e) =>
        isItemPendingWithoutDate(e.nextStep, false, Boolean(e.date || e.nextReturnDate)),
      )
    : exams;

  const filteredNutri = onlyPendingNoDate
    ? nutrition.filter((n) => isItemPendingWithoutDate(n.nextStep, false, false))
    : nutrition;

  const theme = AREA_THEMES.fitness;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Fitness</h1>
          <p className="mt-1 text-sm text-slate-600">
            Organize suas metas de esporte, registros de peso, exames e rotina alimentar.
          </p>
        </div>

        <button
          type="button"
          onClick={primaryAddAction}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap ${theme.buttonBg}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {primaryAddLabel[section]}
        </button>
      </div>

      {/* Sub-abas */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-300/60 p-1"
          role="tablist"
          aria-label="Seções de Fitness"
        >
          {(
            [
              ['esporte', `Esporte (${sportGoals.length})`],
              ['peso', `Peso (${weights.length})`],
              ['exames', `Exames (${exams.length})`],
              ['alimentacao', `Alimentação (${nutrition.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={section === key}
              onClick={() => setSection(key)}
              className={`min-h-[40px] shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                section === key
                  ? `bg-white shadow-xs ${theme.subTabActiveText}`
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {section !== 'peso' && (
          <button
            type="button"
            onClick={() => setOnlyPendingNoDate((v) => !v)}
            aria-pressed={onlyPendingNoDate}
            className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              onlyPendingNoDate
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {onlyPendingNoDate ? 'Mostrando só sem data' : 'Filtrar sem data'}
          </button>
        )}
      </div>

      {/* 1. Metas de esporte */}
      {section === 'esporte' && (
        <section className="space-y-3">
          {sportGoals.length === 0 ? (
            <EmptyState
              description="Cadastre suas modalidades esportivas, frequência semanal e metas definidas por você."
              actionLabel="Cadastrar primeira meta"
              onAction={() => openSportForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : filteredSports.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Nenhuma meta de esporte sem data pendente.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {filteredSports.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900">{item.modality}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-600">
                        {item.weeklyFrequency && <span>{item.weeklyFrequency}</span>}
                        {item.weeklyFrequency && <span aria-hidden="true">·</span>}
                        <span
                          className={
                            item.achieved ? 'font-semibold text-[#0F766E]' : 'text-slate-600'
                          }
                        >
                          {item.achieved ? 'Meta atingida' : 'Em acompanhamento'}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openSportForm(item)}
                        aria-label={`Editar ${item.modality}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSportGoal(item)}
                        aria-label={`Excluir ${item.modality}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {item.measurableGoal && (
                    <p className="mt-2.5 text-sm text-slate-700">
                      <span className="font-semibold text-slate-800">Meta:</span>{' '}
                      {item.measurableGoal}
                    </p>
                  )}

                  <ItemNextStepLine nextStep={item.nextStep} completed={item.achieved} />
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 2. Peso + Gráfico simples */}
      {section === 'peso' && (
        <section className="space-y-4">
          {weights.length === 0 ? (
            <EmptyState
              description="Registre seu peso por data para acompanhar a evolução em um gráfico simples."
              actionLabel="Registrar primeiro peso"
              onAction={() => openWeightForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : (
            <>
              <WeightChart entries={weights} />

              <div className="rounded-2xl border border-slate-200 bg-white">
                <div className="border-b border-slate-100 px-4 py-3 sm:px-5">
                  <h2 className="text-sm font-bold text-slate-900">Histórico de registros</h2>
                </div>
                <ul className="divide-y divide-slate-100">
                  {sortedWeights.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2.5">
                          <span className="text-base font-bold text-slate-900 tabular-nums">
                            {entry.weightKg.toFixed(1).replace('.', ',')} kg
                          </span>
                          <span className="text-xs text-slate-500 tabular-nums">
                            {formatDateBR(entry.date)}
                          </span>
                        </div>
                        {entry.note && (
                          <p className="mt-0.5 text-xs text-slate-600">{entry.note}</p>
                        )}
                        <ItemNextStepLine
                          nextStep={entry.nextStep}
                          hasPrimaryDate={true}
                        />
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openWeightForm(entry)}
                          aria-label={`Editar peso de ${formatDateBR(entry.date)}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteWeight(entry)}
                          aria-label={`Excluir peso de ${formatDateBR(entry.date)}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </section>
      )}

      {/* 3. Exames e consultas */}
      {section === 'exames' && (
        <section className="space-y-3">
          <p className="text-xs text-slate-500">
            Registro pessoal de datas, locais e anotações. Não substitui acompanhamento médico.
          </p>

          {exams.length === 0 ? (
            <EmptyState
              description="Cadastre consultas e exames com data, local, nota de resultado e próximo retorno."
              actionLabel="Cadastrar primeiro exame"
              onAction={() => openExamForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : filteredExams.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Nenhum exame ou consulta sem data pendente.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {filteredExams.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900">{item.type}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
                        {item.date && <span>Data: {formatDateBR(item.date)}</span>}
                        {item.date && item.location && <span aria-hidden="true">·</span>}
                        {item.location && <span>{item.location}</span>}
                      </div>
                      {item.nextReturnDate && (
                        <p className="mt-1 text-xs font-medium text-[#0F766E] tabular-nums">
                          Próximo retorno: {formatDateBR(item.nextReturnDate)}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openExamForm(item)}
                        aria-label={`Editar ${item.type}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExam(item)}
                        aria-label={`Excluir ${item.type}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {item.resultNote && (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      <span className="font-semibold text-slate-800">Nota:</span> {item.resultNote}
                    </p>
                  )}

                  <ItemNextStepLine
                    nextStep={item.nextStep}
                    hasPrimaryDate={Boolean(item.date || item.nextReturnDate)}
                  />
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. Alimentação saudável */}
      {section === 'alimentacao' && (
        <section className="space-y-3">
          <p className="text-xs text-slate-500">
            Espaço livre para organizar seus hábitos da semana e sua lista simples, sem dieta
            prescrita.
          </p>

          {nutrition.length === 0 ? (
            <EmptyState
              description="Anote um hábito ou plano semanal definido por você e monte sua lista simples."
              actionLabel="Cadastrar primeiro hábito"
              onAction={() => openNutriForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : filteredNutri.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Nenhum hábito alimentar sem data pendente.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {filteredNutri.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-bold text-slate-900">{item.weeklyPlan}</h2>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openNutriForm(item)}
                        aria-label={`Editar ${item.weeklyPlan}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNutrition(item)}
                        aria-label={`Excluir ${item.weeklyPlan}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {item.items.length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {item.items.map((check) => (
                        <li key={check.id}>
                          <button
                            type="button"
                            onClick={() => toggleNutritionChecklist(item, check.id)}
                            className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-1 text-left text-sm transition-colors hover:bg-slate-50"
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                                check.done
                                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {check.done && <Check className="h-3.5 w-3.5" />}
                            </span>
                            <span
                              className={
                                check.done ? 'text-slate-400 line-through' : 'text-slate-700'
                              }
                            >
                              {check.text}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <ItemNextStepLine nextStep={item.nextStep} />
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal Meta de Esporte */}
      <ModalSheet
        open={sportOpen}
        onClose={() => setSportOpen(false)}
        title={editingSport ? 'Editar meta de esporte' : 'Nova meta de esporte'}
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setSportOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="sport-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="sport-form" onSubmit={handleSportSubmit} className="space-y-4">
          {sErr && <p className="text-sm font-medium text-red-700">{sErr}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Modalidade *
            <input
              type="text"
              required
              value={sModality}
              onChange={(e) => setSModality(e.target.value)}
              placeholder="Ex.: Corrida, Musculação, Natação"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Frequência semanal
            <input
              type="text"
              value={sFreq}
              onChange={(e) => setSFreq(e.target.value)}
              placeholder="Ex.: 3x por semana"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Meta mensurável escrita por você
            <textarea
              rows={2}
              value={sGoal}
              onChange={(e) => setSGoal(e.target.value)}
              placeholder="Ex.: Completar 5 km sem pausar até outubro"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-800">
            <input
              type="checkbox"
              checked={sAchieved}
              onChange={(e) => setSAchieved(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0F766E]"
            />
            Marcar meta como atingida
          </label>

          <NextStepFields value={sNextStep} onChange={setSNextStep} />
        </form>
      </ModalSheet>

      {/* Modal Peso */}
      <ModalSheet
        open={weightOpen}
        onClose={() => setWeightOpen(false)}
        title={editingWeight ? 'Editar registro de peso' : 'Registrar peso'}
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setWeightOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="weight-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="weight-form" onSubmit={handleWeightSubmit} className="space-y-4">
          {wErr && <p className="text-sm font-medium text-red-700">{wErr}</p>}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Data *
              <input
                type="date"
                required
                value={wDate}
                onChange={(e) => setWDate(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Peso (kg) *
              <input
                type="text"
                inputMode="decimal"
                required
                value={wValue}
                onChange={(e) => setWValue(e.target.value)}
                placeholder="Ex.: 72,5"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-slate-700">
            Nota opcional
            <input
              type="text"
              value={wNote}
              onChange={(e) => setWNote(e.target.value)}
              placeholder="Ex.: Medição pela manhã"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <NextStepFields value={wNextStep} onChange={setWNextStep} />
        </form>
      </ModalSheet>

      {/* Modal Exame / Consulta */}
      <ModalSheet
        open={examOpen}
        onClose={() => setExamOpen(false)}
        title={editingExam ? 'Editar exame ou consulta' : 'Novo exame ou consulta'}
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setExamOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="exam-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="exam-form" onSubmit={handleExamSubmit} className="space-y-4">
          {eErr && <p className="text-sm font-medium text-red-700">{eErr}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Tipo de exame ou consulta *
            <input
              type="text"
              required
              value={eType}
              onChange={(e) => setEType(e.target.value)}
              placeholder="Ex.: Consulta oftalmológica, Exame de sangue"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Data
              <input
                type="date"
                value={eDate}
                onChange={(e) => setEDate(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Data do próximo retorno
              <input
                type="date"
                value={eReturn}
                onChange={(e) => setEReturn(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-slate-700">
            Local
            <input
              type="text"
              value={eLocation}
              onChange={(e) => setELocation(e.target.value)}
              placeholder="Clínica, laboratório ou consultório"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Nota de resultado
            <textarea
              rows={2}
              value={eResult}
              onChange={(e) => setEResult(e.target.value)}
              placeholder="Anotações pessoais após a consulta ou exame"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <NextStepFields value={eNextStep} onChange={setENextStep} />
        </form>
      </ModalSheet>

      {/* Modal Alimentação */}
      <ModalSheet
        open={nutriOpen}
        onClose={() => setNutriOpen(false)}
        title={editingNutri ? 'Editar hábito alimentar' : 'Novo hábito alimentar'}
        subtitle="Organização pessoal da semana, sem dieta prescrita."
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setNutriOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="nutri-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="nutri-form" onSubmit={handleNutriSubmit} className="space-y-4">
          {nErr && <p className="text-sm font-medium text-red-700">{nErr}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Hábito ou plano da semana *
            <input
              type="text"
              required
              value={nPlan}
              onChange={(e) => setNPlan(e.target.value)}
              placeholder="Ex.: Organizar feira aos sábados"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <div>
            <p className="text-xs font-semibold text-slate-700">Lista simples</p>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={nNewItemText}
                onChange={(e) => setNNewItemText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addDraftNutriItem();
                  }
                }}
                placeholder="Adicionar item à lista"
                className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
              />
              <button
                type="button"
                onClick={addDraftNutriItem}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
              >
                Adicionar
              </button>
            </div>
            {nItems.length > 0 && (
              <ul className="mt-2.5 space-y-1.5">
                {nItems.map((it) => (
                  <li
                    key={it.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                  >
                    <span className="truncate">{it.text}</span>
                    <button
                      type="button"
                      onClick={() => setNItems((prev) => prev.filter((x) => x.id !== it.id))}
                      aria-label={`Remover ${it.text}`}
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <NextStepFields value={nNextStep} onChange={setNNextStep} />
        </form>
      </ModalSheet>
    </div>
  );
};

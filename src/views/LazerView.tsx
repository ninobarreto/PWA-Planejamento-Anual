import React, {useState} from 'react';
import {Check, Pencil, Plus, Trash2, X} from 'lucide-react';
import {EmptyState} from '../components/ui/EmptyState';
import {
  isItemPendingWithoutDate,
  ItemNextStepLine,
} from '../components/ui/ItemNextStepLine';
import {ModalSheet} from '../components/ui/ModalSheet';
import {NextStepFields} from '../components/ui/NextStepFields';
import {
  ChecklistItem,
  LeisureEventItem,
  LeisureIdeaItem,
  NextStep,
  TripItem,
} from '../types/planner';
import {AREA_THEMES} from '../utils/areaThemes';
import {
  formatCurrencyBRL,
  formatDateBR,
  generateId,
  parseNumberInput,
} from '../utils/format';

interface LazerViewProps {
  trips: TripItem[];
  leisureEvents: LeisureEventItem[];
  leisureIdeas: LeisureIdeaItem[];
  onSaveTrip: (item: TripItem) => void;
  onDeleteTrip: (item: TripItem) => void;
  onSaveEvent: (item: LeisureEventItem) => void;
  onDeleteEvent: (item: LeisureEventItem) => void;
  onSaveIdea: (item: LeisureIdeaItem) => void;
  onDeleteIdea: (item: LeisureIdeaItem) => void;
}

type LazerSection = 'viagens' | 'programas' | 'ideias';
const EMPTY_NEXT_STEP: NextStep = {description: '', date: ''};

export const LazerView: React.FC<LazerViewProps> = ({
  trips,
  leisureEvents,
  leisureIdeas,
  onSaveTrip,
  onDeleteTrip,
  onSaveEvent,
  onDeleteEvent,
  onSaveIdea,
  onDeleteIdea,
}) => {
  const [section, setSection] = useState<LazerSection>('viagens');
  const [onlyPendingNoDate, setOnlyPendingNoDate] = useState(false);

  // Trip modal
  const [tripOpen, setTripOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<TripItem | null>(null);
  const [tDest, setTDest] = useState('');
  const [tPeriod, setTPeriod] = useState('');
  const [tStartDate, setTStartDate] = useState('');
  const [tBudget, setTBudget] = useState('');
  const [tBooked, setTBooked] = useState(false);
  const [tChecklist, setTChecklist] = useState<ChecklistItem[]>([]);
  const [tNewCheck, setTNewCheck] = useState('');
  const [tNextStep, setTNextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [tErr, setTErr] = useState('');

  // Event modal
  const [eventOpen, setEventOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<LeisureEventItem | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('');
  const [evWith, setEvWith] = useState('');
  const [evCost, setEvCost] = useState('');
  const [evDone, setEvDone] = useState(false);
  const [evNextStep, setEvNextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [evErr, setEvErr] = useState('');

  // Idea modal
  const [ideaOpen, setIdeaOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<LeisureIdeaItem | null>(null);
  const [idTitle, setIdTitle] = useState('');
  const [idNote, setIdNote] = useState('');
  const [idSeason, setIdSeason] = useState('');
  const [idNextStep, setIdNextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [idErr, setIdErr] = useState('');

  const openTripForm = (item?: TripItem) => {
    setTErr('');
    setTNewCheck('');
    if (item) {
      setEditingTrip(item);
      setTDest(item.destination);
      setTPeriod(item.period);
      setTStartDate(item.startDate);
      setTBudget(item.budget !== null ? String(item.budget).replace('.', ',') : '');
      setTBooked(item.booked);
      setTChecklist(item.checklist);
      setTNextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingTrip(null);
      setTDest('');
      setTPeriod('');
      setTStartDate('');
      setTBudget('');
      setTBooked(false);
      setTChecklist([]);
      setTNextStep(EMPTY_NEXT_STEP);
    }
    setTripOpen(true);
  };

  const addDraftTripCheck = () => {
    if (!tNewCheck.trim()) return;
    setTChecklist((prev) => [...prev, {id: generateId(), text: tNewCheck.trim(), done: false}]);
    setTNewCheck('');
  };

  const handleTripSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tDest.trim()) {
      setTErr('Informe o destino da viagem.');
      return;
    }
    const finalChecklist = tNewCheck.trim()
      ? [...tChecklist, {id: generateId(), text: tNewCheck.trim(), done: false}]
      : tChecklist;

    onSaveTrip({
      id: editingTrip?.id ?? generateId(),
      destination: tDest.trim(),
      period: tPeriod.trim(),
      startDate: tStartDate,
      budget: parseNumberInput(tBudget),
      booked: tBooked,
      checklist: finalChecklist,
      nextStep: {description: tNextStep.description.trim(), date: tNextStep.date},
      isExample: editingTrip?.isExample,
    });
    setTripOpen(false);
  };

  const toggleTripChecklist = (trip: TripItem, checkId: string) => {
    onSaveTrip({
      ...trip,
      checklist: trip.checklist.map((c) => (c.id === checkId ? {...c, done: !c.done} : c)),
    });
  };

  const openEventForm = (item?: LeisureEventItem) => {
    setEvErr('');
    if (item) {
      setEditingEvent(item);
      setEvTitle(item.title);
      setEvDate(item.date);
      setEvWith(item.withWhom);
      setEvCost(item.estimatedCost !== null ? String(item.estimatedCost).replace('.', ',') : '');
      setEvDone(item.done);
      setEvNextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingEvent(null);
      setEvTitle('');
      setEvDate('');
      setEvWith('');
      setEvCost('');
      setEvDone(false);
      setEvNextStep(EMPTY_NEXT_STEP);
    }
    setEventOpen(true);
  };

  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) {
      setEvErr('Informe qual é o programa de lazer.');
      return;
    }
    onSaveEvent({
      id: editingEvent?.id ?? generateId(),
      title: evTitle.trim(),
      date: evDate,
      withWhom: evWith.trim(),
      estimatedCost: parseNumberInput(evCost),
      done: evDone,
      nextStep: {description: evNextStep.description.trim(), date: evNextStep.date},
      isExample: editingEvent?.isExample,
    });
    setEventOpen(false);
  };

  const openIdeaForm = (item?: LeisureIdeaItem) => {
    setIdErr('');
    if (item) {
      setEditingIdea(item);
      setIdTitle(item.title);
      setIdNote(item.note);
      setIdSeason(item.season);
      setIdNextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingIdea(null);
      setIdTitle('');
      setIdNote('');
      setIdSeason('');
      setIdNextStep(EMPTY_NEXT_STEP);
    }
    setIdeaOpen(true);
  };

  const handleIdeaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idTitle.trim()) {
      setIdErr('Informe a ideia de lazer.');
      return;
    }
    onSaveIdea({
      id: editingIdea?.id ?? generateId(),
      title: idTitle.trim(),
      note: idNote.trim(),
      season: idSeason.trim(),
      nextStep: {description: idNextStep.description.trim(), date: idNextStep.date},
      isExample: editingIdea?.isExample,
    });
    setIdeaOpen(false);
  };

  const primaryAddAction = () => {
    if (section === 'viagens') openTripForm();
    else if (section === 'programas') openEventForm();
    else openIdeaForm();
  };

  const primaryAddLabel: Record<LazerSection, string> = {
    viagens: 'Nova viagem',
    programas: 'Novo programa',
    ideias: 'Nova ideia',
  };

  const filteredTrips = onlyPendingNoDate
    ? trips.filter((t) =>
        isItemPendingWithoutDate(t.nextStep, false, Boolean(t.startDate || t.period.trim())),
      )
    : trips;

  const filteredEvents = onlyPendingNoDate
    ? leisureEvents.filter((e) =>
        isItemPendingWithoutDate(e.nextStep, e.done, Boolean(e.date)),
      )
    : leisureEvents;

  const filteredIdeas = onlyPendingNoDate
    ? leisureIdeas.filter((i) => isItemPendingWithoutDate(i.nextStep, false, false))
    : leisureIdeas;

  const theme = AREA_THEMES.lazer;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Lazer</h1>
          <p className="mt-1 text-sm text-slate-600">
            Planeje viagens, programas com antecedência e guarde ideias para encaixar no ano.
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
          aria-label="Seções de Lazer"
        >
          {(
            [
              ['viagens', `Viagens (${trips.length})`],
              ['programas', `Programas (${leisureEvents.length})`],
              ['ideias', `Ideias (${leisureIdeas.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={section === key}
              onClick={() => setSection(key)}
              className={`min-h-[40px] shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                section === key
                  ? `bg-white shadow-xs ${theme.subTabActiveText}`
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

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
      </div>

      {/* 1. Viagens */}
      {section === 'viagens' && (
        <section className="space-y-3">
          {trips.length === 0 ? (
            <EmptyState
              description="Cadastre suas viagens do ano com destino, período, orçamento, status de reserva e checklist."
              actionLabel="Cadastrar primeira viagem"
              onAction={() => openTripForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : filteredTrips.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Nenhuma viagem sem data pendente.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {filteredTrips.map((trip) => {
                const doneChecks = trip.checklist.filter((c) => c.done).length;
                return (
                  <article
                    key={trip.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-slate-900">{trip.destination}</h2>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
                          {trip.period && <span>{trip.period}</span>}
                          {trip.period && trip.startDate && <span aria-hidden="true">·</span>}
                          {trip.startDate && <span>Início: {formatDateBR(trip.startDate)}</span>}
                          {(trip.period || trip.startDate) && <span aria-hidden="true">·</span>}
                          <span>{formatCurrencyBRL(trip.budget)}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              trip.booked ? 'font-semibold text-[#0F766E]' : 'text-slate-600'
                            }
                          >
                            Reserva feita: {trip.booked ? 'Sim' : 'Não'}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openTripForm(trip)}
                          aria-label={`Editar ${trip.destination}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTrip(trip)}
                          aria-label={`Excluir ${trip.destination}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {trip.checklist.length > 0 && (
                      <div className="mt-3 border-t border-slate-100 pt-3">
                        <p className="text-xs font-semibold text-slate-600 tabular-nums">
                          Checklist da viagem ({doneChecks}/{trip.checklist.length})
                        </p>
                        <ul className="mt-1.5 space-y-1">
                          {trip.checklist.map((item) => (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => toggleTripChecklist(trip, item.id)}
                                className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-1 text-left text-sm transition-colors hover:bg-slate-50"
                              >
                                <span
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                                    item.done
                                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                      : 'border-slate-300 bg-white'
                                  }`}
                                >
                                  {item.done && <Check className="h-3.5 w-3.5" />}
                                </span>
                                <span
                                  className={
                                    item.done ? 'text-slate-400 line-through' : 'text-slate-700'
                                  }
                                >
                                  {item.text}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <ItemNextStepLine
                      nextStep={trip.nextStep}
                      hasPrimaryDate={Boolean(trip.startDate || trip.period.trim())}
                    />
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 2. Programas de lazer com antecedência */}
      {section === 'programas' && (
        <section className="space-y-3">
          {leisureEvents.length === 0 ? (
            <EmptyState
              description="Cadastre shows, passeios, encontros ou eventos planejados com antecedência."
              actionLabel="Cadastrar primeiro programa"
              onAction={() => openEventForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Nenhum programa sem data pendente.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {filteredEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900">{ev.title}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
                        {ev.date && <span>{formatDateBR(ev.date)}</span>}
                        {ev.date && ev.withWhom && <span aria-hidden="true">·</span>}
                        {ev.withWhom && <span>Com {ev.withWhom}</span>}
                        {(ev.date || ev.withWhom) && <span aria-hidden="true">·</span>}
                        <span>{formatCurrencyBRL(ev.estimatedCost)}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            ev.done ? 'font-semibold text-[#0F766E]' : 'text-slate-600'
                          }
                        >
                          {ev.done ? 'Realizado' : 'Previsto'}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEventForm(ev)}
                        aria-label={`Editar ${ev.title}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEvent(ev)}
                        aria-label={`Excluir ${ev.title}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <ItemNextStepLine
                    nextStep={ev.nextStep}
                    completed={ev.done}
                    hasPrimaryDate={Boolean(ev.date)}
                  />
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3. Ideias de lazer guardadas */}
      {section === 'ideias' && (
        <section className="space-y-3">
          {leisureIdeas.length === 0 ? (
            <EmptyState
              description="Guarde aqui lugares, passeios e atividades de lazer para encaixar quando surgir espaço no ano."
              actionLabel="Guardar primeira ideia"
              onAction={() => openIdeaForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : filteredIdeas.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Nenhuma ideia sem data pendente.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {filteredIdeas.map((idea) => (
                <article
                  key={idea.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900">{idea.title}</h2>
                      {idea.season && (
                        <p className="mt-1 text-xs text-slate-600">Época sugerida: {idea.season}</p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openIdeaForm(idea)}
                        aria-label={`Editar ${idea.title}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteIdea(idea)}
                        aria-label={`Excluir ${idea.title}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {idea.note && (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{idea.note}</p>
                  )}

                  <ItemNextStepLine nextStep={idea.nextStep} />
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal Viagem */}
      <ModalSheet
        open={tripOpen}
        onClose={() => setTripOpen(false)}
        title={editingTrip ? 'Editar viagem' : 'Nova viagem'}
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setTripOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="trip-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="trip-form" onSubmit={handleTripSubmit} className="space-y-4">
          {tErr && <p className="text-sm font-medium text-red-700">{tErr}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Destino *
            <input
              type="text"
              required
              value={tDest}
              onChange={(e) => setTDest(e.target.value)}
              placeholder="Ex.: Paraty, Gramado, Chapada"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Período
              <input
                type="text"
                value={tPeriod}
                onChange={(e) => setTPeriod(e.target.value)}
                placeholder="Ex.: 10 a 15 de julho"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Data prevista de início
              <input
                type="date"
                value={tStartDate}
                onChange={(e) => setTStartDate(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Orçamento previsto (R$)
              <input
                type="text"
                inputMode="decimal"
                value={tBudget}
                onChange={(e) => setTBudget(e.target.value)}
                placeholder="Ex.: 2500,00"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>

            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 self-end rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={tBooked}
                onChange={(e) => setTBooked(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0F766E]"
              />
              Reserva feita
            </label>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">Checklist da viagem</p>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={tNewCheck}
                onChange={(e) => setTNewCheck(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addDraftTripCheck();
                  }
                }}
                placeholder="Ex.: Documentos, passagens, hospedagem"
                className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
              />
              <button
                type="button"
                onClick={addDraftTripCheck}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
              >
                Adicionar
              </button>
            </div>
            {tChecklist.length > 0 && (
              <ul className="mt-2.5 space-y-1.5">
                {tChecklist.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                  >
                    <span className="truncate">{c.text}</span>
                    <button
                      type="button"
                      onClick={() => setTChecklist((prev) => prev.filter((x) => x.id !== c.id))}
                      aria-label={`Remover ${c.text}`}
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <NextStepFields value={tNextStep} onChange={setTNextStep} />
        </form>
      </ModalSheet>

      {/* Modal Programa de lazer */}
      <ModalSheet
        open={eventOpen}
        onClose={() => setEventOpen(false)}
        title={editingEvent ? 'Editar programa de lazer' : 'Novo programa de lazer'}
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEventOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="event-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="event-form" onSubmit={handleEventSubmit} className="space-y-4">
          {evErr && <p className="text-sm font-medium text-red-700">{evErr}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            O que é *
            <input
              type="text"
              required
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Ex.: Show, teatro, jantar especial"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Data
              <input
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Custo previsto (R$)
              <input
                type="text"
                inputMode="decimal"
                value={evCost}
                onChange={(e) => setEvCost(e.target.value)}
                placeholder="Ex.: 180,00"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-slate-700">
            Com quem
            <input
              type="text"
              value={evWith}
              onChange={(e) => setEvWith(e.target.value)}
              placeholder="Ex.: Família, amigos, sozinho"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-800">
            <input
              type="checkbox"
              checked={evDone}
              onChange={(e) => setEvDone(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0F766E]"
            />
            Programa já realizado
          </label>

          <NextStepFields value={evNextStep} onChange={setEvNextStep} />
        </form>
      </ModalSheet>

      {/* Modal Ideia de lazer */}
      <ModalSheet
        open={ideaOpen}
        onClose={() => setIdeaOpen(false)}
        title={editingIdea ? 'Editar ideia de lazer' : 'Nova ideia de lazer'}
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIdeaOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="leisure-idea-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="leisure-idea-form" onSubmit={handleIdeaSubmit} className="space-y-4">
          {idErr && <p className="text-sm font-medium text-red-700">{idErr}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Ideia *
            <input
              type="text"
              required
              value={idTitle}
              onChange={(e) => setIdTitle(e.target.value)}
              placeholder="Ex.: Visitar museu novo, trilha de fim de semana"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Época ou mês desejado (opcional)
            <input
              type="text"
              value={idSeason}
              onChange={(e) => setIdSeason(e.target.value)}
              placeholder="Ex.: Inverno, férias de julho"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Detalhes curtos
            <textarea
              rows={2}
              value={idNote}
              onChange={(e) => setIdNote(e.target.value)}
              placeholder="Observações para lembrar depois..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <NextStepFields value={idNextStep} onChange={setIdNextStep} />
        </form>
      </ModalSheet>
    </div>
  );
};

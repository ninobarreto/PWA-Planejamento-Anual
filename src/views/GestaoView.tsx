import React, {useState} from 'react';
import {AlertCircle, ArrowRight, Check, Pencil, Plus, Trash2} from 'lucide-react';
import {EmptyState} from '../components/ui/EmptyState';
import {
  isItemPendingWithoutDate,
  ItemNextStepLine,
} from '../components/ui/ItemNextStepLine';
import {ModalSheet} from '../components/ui/ModalSheet';
import {NextStepFields} from '../components/ui/NextStepFields';
import {
  BillItem,
  InvestmentMapItem,
  NextStep,
  PersonalIdeaItem,
} from '../types/planner';
import {AREA_THEMES} from '../utils/areaThemes';
import {
  formatCurrencyBRL,
  formatDateBR,
  generateId,
  getBillDueStatus,
  parseNumberInput,
} from '../utils/format';

interface GestaoViewProps {
  bills: BillItem[];
  investments: InvestmentMapItem[];
  personalIdeas: PersonalIdeaItem[];
  onSaveBill: (item: BillItem) => void;
  onDeleteBill: (item: BillItem) => void;
  onSaveInvestment: (item: InvestmentMapItem) => void;
  onDeleteInvestment: (item: InvestmentMapItem) => void;
  onSavePersonalIdea: (item: PersonalIdeaItem) => void;
  onDeletePersonalIdea: (item: PersonalIdeaItem) => void;
}

type GestaoSection = 'contas' | 'investimentos' | 'ideias';
const EMPTY_NEXT_STEP: NextStep = {description: '', date: ''};

const IDEA_AREAS = [
  'Desenvolvimento pessoal',
  'Fitness',
  'Lazer',
  'Gestão pessoal',
  'Outra área',
];

export const GestaoView: React.FC<GestaoViewProps> = ({
  bills,
  investments,
  personalIdeas,
  onSaveBill,
  onDeleteBill,
  onSaveInvestment,
  onDeleteInvestment,
  onSavePersonalIdea,
  onDeletePersonalIdea,
}) => {
  const [section, setSection] = useState<GestaoSection>('contas');
  const [onlyPendingNoDate, setOnlyPendingNoDate] = useState(false);

  // Bill modal
  const [billOpen, setBillOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<BillItem | null>(null);
  const [bName, setBName] = useState('');
  const [bAmount, setBAmount] = useState('');
  const [bDueDay, setBDueDay] = useState('10');
  const [bPaid, setBPaid] = useState(false);
  const [bRecurring, setBRecurring] = useState(true);
  const [bNextStep, setBNextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [bErr, setBErr] = useState('');

  // Investment modal
  const [invOpen, setInvOpen] = useState(false);
  const [editingInv, setEditingInv] = useState<InvestmentMapItem | null>(null);
  const [iWhere, setIWhere] = useState('');
  const [iGoal, setIGoal] = useState('');
  const [iContribution, setIContribution] = useState('');
  const [iNote, setINote] = useState('');
  const [iNextStep, setINextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [iErr, setIErr] = useState('');

  // Idea modal
  const [ideaOpen, setIdeaOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<PersonalIdeaItem | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pArea, setPArea] = useState('Gestão pessoal');
  const [pNextStepDesc, setPNextStepDesc] = useState('');
  const [pReviewDate, setPReviewDate] = useState('');
  const [pNote, setPNote] = useState('');
  const [pErr, setPErr] = useState('');

  const openBillForm = (item?: BillItem) => {
    setBErr('');
    if (item) {
      setEditingBill(item);
      setBName(item.name);
      setBAmount(item.amount !== null ? String(item.amount).replace('.', ',') : '');
      setBDueDay(String(item.dueDay));
      setBPaid(item.paid);
      setBRecurring(item.recurring);
      setBNextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingBill(null);
      setBName('');
      setBAmount('');
      setBDueDay('10');
      setBPaid(false);
      setBRecurring(true);
      setBNextStep(EMPTY_NEXT_STEP);
    }
    setBillOpen(true);
  };

  const handleBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName.trim()) {
      setBErr('Informe o nome da conta.');
      return;
    }
    const dayNum = parseInt(bDueDay, 10);
    if (Number.isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
      setBErr('Informe um dia de vencimento entre 1 e 31.');
      return;
    }
    onSaveBill({
      id: editingBill?.id ?? generateId(),
      name: bName.trim(),
      amount: parseNumberInput(bAmount),
      dueDay: dayNum,
      paid: bPaid,
      recurring: bRecurring,
      nextStep: {description: bNextStep.description.trim(), date: bNextStep.date},
      isExample: editingBill?.isExample,
    });
    setBillOpen(false);
  };

  const openInvForm = (item?: InvestmentMapItem) => {
    setIErr('');
    if (item) {
      setEditingInv(item);
      setIWhere(item.where);
      setIGoal(item.goal);
      setIContribution(
        item.plannedContribution !== null ? String(item.plannedContribution).replace('.', ',') : '',
      );
      setINote(item.note);
      setINextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingInv(null);
      setIWhere('');
      setIGoal('');
      setIContribution('');
      setINote('');
      setINextStep(EMPTY_NEXT_STEP);
    }
    setInvOpen(true);
  };

  const handleInvSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!iWhere.trim()) {
      setIErr('Informe onde está o investimento ou reserva.');
      return;
    }
    onSaveInvestment({
      id: editingInv?.id ?? generateId(),
      where: iWhere.trim(),
      goal: iGoal.trim(),
      plannedContribution: parseNumberInput(iContribution),
      note: iNote.trim(),
      nextStep: {description: iNextStep.description.trim(), date: iNextStep.date},
      isExample: editingInv?.isExample,
    });
    setInvOpen(false);
  };

  const openIdeaForm = (item?: PersonalIdeaItem) => {
    setPErr('');
    if (item) {
      setEditingIdea(item);
      setPTitle(item.title);
      setPArea(item.area || 'Gestão pessoal');
      setPNextStepDesc(item.nextStepDescription);
      setPReviewDate(item.reviewDate);
      setPNote(item.note);
    } else {
      setEditingIdea(null);
      setPTitle('');
      setPArea('Gestão pessoal');
      setPNextStepDesc('');
      setPReviewDate('');
      setPNote('');
    }
    setIdeaOpen(true);
  };

  const handleIdeaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim()) {
      setPErr('Descreva a nova ideia.');
      return;
    }
    onSavePersonalIdea({
      id: editingIdea?.id ?? generateId(),
      title: pTitle.trim(),
      area: pArea,
      nextStepDescription: pNextStepDesc.trim(),
      reviewDate: pReviewDate,
      note: pNote.trim(),
      isExample: editingIdea?.isExample,
    });
    setIdeaOpen(false);
  };

  const primaryAddAction = () => {
    if (section === 'contas') openBillForm();
    else if (section === 'investimentos') openInvForm();
    else openIdeaForm();
  };

  const primaryAddLabel: Record<GestaoSection, string> = {
    contas: 'Nova conta',
    investimentos: 'Novo item no mapa',
    ideias: 'Nova ideia',
  };

  const sortedBills = [...bills].sort((a, b) => {
    const sa = getBillDueStatus(a.dueDay, a.paid);
    const sb = getBillDueStatus(b.dueDay, b.paid);
    return sa.daysDiff - sb.daysDiff;
  });

  const filteredBills = onlyPendingNoDate
    ? sortedBills.filter((b) => isItemPendingWithoutDate(b.nextStep, b.paid, true))
    : sortedBills;

  const filteredInvestments = onlyPendingNoDate
    ? investments.filter((i) => isItemPendingWithoutDate(i.nextStep, false, false))
    : investments;

  const filteredIdeas = onlyPendingNoDate
    ? personalIdeas.filter((i) => !i.reviewDate)
    : personalIdeas;

  const totalPendingBills = bills
    .filter((b) => !b.paid && b.amount !== null)
    .reduce((acc, b) => acc + (b.amount ?? 0), 0);

  const totalPlannedContribution = investments.reduce(
    (acc, i) => acc + (i.plannedContribution ?? 0),
    0,
  );

  const theme = AREA_THEMES.gestao;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Gestão pessoal</h1>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhe contas e vencimentos, seu mapa de investimentos e novas ideias do ano.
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
          aria-label="Seções de Gestão pessoal"
        >
          {(
            [
              ['contas', `Contas (${bills.length})`],
              ['investimentos', `Investimentos (${investments.length})`],
              ['ideias', `Novas ideias (${personalIdeas.length})`],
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

      {/* 1. Contas e vencimentos */}
      {section === 'contas' && (
        <section className="space-y-4">
          {bills.length === 0 ? (
            <EmptyState
              description="Cadastre suas contas com valor, dia do vencimento e se são recorrentes para destacar o que vence nos próximos dias."
              actionLabel="Cadastrar primeira conta"
              onAction={() => openBillForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm tabular-nums sm:px-5">
                <span className="text-slate-600">
                  Total pendente cadastrado:{' '}
                  <strong className="font-bold text-slate-900">
                    {formatCurrencyBRL(totalPendingBills)}
                  </strong>
                </span>
                <span className="text-xs text-slate-500">
                  {bills.filter((b) => b.paid).length} de {bills.length} pagas
                </span>
              </div>

              {filteredBills.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
                  Nenhuma conta sem data pendente.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
                  {filteredBills.map((bill) => {
                    const status = getBillDueStatus(bill.dueDay, bill.paid);
                    return (
                      <article
                        key={bill.id}
                        className={`rounded-2xl border p-4 sm:p-5 ${
                          status.tone === 'overdue'
                            ? 'border-red-200 bg-red-50/40'
                            : status.tone === 'soon'
                              ? 'border-amber-200 bg-amber-50/40'
                              : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <button
                              type="button"
                              onClick={() => onSaveBill({...bill, paid: !bill.paid})}
                              aria-label={
                                bill.paid
                                  ? `Marcar ${bill.name} como não paga`
                                  : `Marcar ${bill.name} como paga`
                              }
                              className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                                bill.paid
                                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                  : 'border-slate-300 bg-white text-slate-400 hover:border-[#0F766E] hover:text-[#0F766E]'
                              }`}
                            >
                              <Check className="h-5 w-5" />
                            </button>

                            <div className="min-w-0">
                              <h2
                                className={`text-base font-bold ${
                                  bill.paid ? 'text-slate-500 line-through' : 'text-slate-900'
                                }`}
                              >
                                {bill.name}
                              </h2>
                              <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                                {formatCurrencyBRL(bill.amount)}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums">
                                <span
                                  className={
                                    status.tone === 'overdue'
                                      ? 'font-semibold text-red-700'
                                      : status.tone === 'soon'
                                        ? 'font-semibold text-amber-900'
                                        : status.tone === 'paid'
                                          ? 'font-semibold text-[#0F766E]'
                                          : 'text-slate-600'
                                  }
                                >
                                  {status.label}
                                </span>
                                <span aria-hidden="true" className="text-slate-400">
                                  ·
                                </span>
                                <span className="text-slate-600">
                                  Vencimento dia {bill.dueDay}
                                </span>
                                <span aria-hidden="true" className="text-slate-400">
                                  ·
                                </span>
                                <span className="text-slate-600">
                                  {bill.recurring ? 'Recorrente' : 'Pontual'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openBillForm(bill)}
                              aria-label={`Editar ${bill.name}`}
                              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-white/80 hover:text-slate-900"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteBill(bill)}
                              aria-label={`Excluir ${bill.name}`}
                              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <ItemNextStepLine
                          nextStep={bill.nextStep}
                          completed={bill.paid}
                          hasPrimaryDate={true}
                        />
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* 2. Mapa de investimentos */}
      {section === 'investimentos' && (
        <section className="space-y-4">
          <p className="text-xs text-slate-500">
            Apenas seu mapa pessoal de organização, sem recomendação de ativos ou promessa de
            resultado.
          </p>

          {investments.length === 0 ? (
            <EmptyState
              description="Organize aqui onde cada reserva está guardada, seu objetivo e o aporte previsto por você."
              actionLabel="Cadastrar primeiro item no mapa"
              onAction={() => openInvForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm tabular-nums sm:px-5">
                <span className="text-slate-600">
                  Soma dos aportes previstos cadastrados:{' '}
                  <strong className="font-bold text-slate-900">
                    {formatCurrencyBRL(totalPlannedContribution)}
                  </strong>
                </span>
                <span className="text-xs text-slate-500">
                  {investments.length}{' '}
                  {investments.length === 1 ? 'registro no mapa' : 'registros no mapa'}
                </span>
              </div>

              {filteredInvestments.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
                  Nenhum item sem data pendente.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
                  {filteredInvestments.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="text-base font-bold text-slate-900">{item.where}</h2>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
                            {item.goal && <span>Objetivo: {item.goal}</span>}
                            {item.goal && <span aria-hidden="true">·</span>}
                            <span>
                              Aporte previsto:{' '}
                              <strong className="font-semibold text-slate-900">
                                {formatCurrencyBRL(item.plannedContribution)}
                              </strong>
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openInvForm(item)}
                            aria-label={`Editar ${item.where}`}
                            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteInvestment(item)}
                            aria-label={`Excluir ${item.where}`}
                            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {item.note && (
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.note}</p>
                      )}

                      <ItemNextStepLine nextStep={item.nextStep} />
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* 3. Novas ideias */}
      {section === 'ideias' && (
        <section className="space-y-3">
          {personalIdeas.length === 0 ? (
            <EmptyState
              description="Guarde novas ideias com área relacionada, próximo passo e data de revisão para não se perderem."
              actionLabel="Cadastrar primeira ideia"
              onAction={() => openIdeaForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : filteredIdeas.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Nenhuma ideia sem data de revisão pendente.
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
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-600 tabular-nums">
                        <span>{idea.area}</span>
                        {idea.reviewDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Revisão em {formatDateBR(idea.reviewDate)}</span>
                          </>
                        )}
                      </div>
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
                        onClick={() => onDeletePersonalIdea(idea)}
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

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-xs">
                    {idea.nextStepDescription && (
                      <span className="inline-flex items-center gap-1.5 text-slate-700">
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="font-semibold text-slate-800">Próximo passo:</strong>{' '}
                          {idea.nextStepDescription}
                        </span>
                      </span>
                    )}
                    {!idea.reviewDate && (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-800">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Pendência sem data de revisão</span>
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal Conta */}
      <ModalSheet
        open={billOpen}
        onClose={() => setBillOpen(false)}
        title={editingBill ? 'Editar conta' : 'Nova conta ou vencimento'}
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setBillOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="bill-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="bill-form" onSubmit={handleBillSubmit} className="space-y-4">
          {bErr && <p className="text-sm font-medium text-red-700">{bErr}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Conta *
            <input
              type="text"
              required
              value={bName}
              onChange={(e) => setBName(e.target.value)}
              placeholder="Ex.: Energia elétrica, Seguro do carro, IPTU"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Valor (R$)
              <input
                type="text"
                inputMode="decimal"
                value={bAmount}
                onChange={(e) => setBAmount(e.target.value)}
                placeholder="Ex.: 240,50"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Dia do vencimento (1 a 31) *
              <input
                type="number"
                min={1}
                max={31}
                required
                value={bDueDay}
                onChange={(e) => setBDueDay(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={bPaid}
                onChange={(e) => setBPaid(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0F766E]"
              />
              Pago
            </label>

            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={bRecurring}
                onChange={(e) => setBRecurring(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0F766E]"
              />
              Recorrente
            </label>
          </div>

          <NextStepFields value={bNextStep} onChange={setBNextStep} />
        </form>
      </ModalSheet>

      {/* Modal Mapa de investimentos */}
      <ModalSheet
        open={invOpen}
        onClose={() => setInvOpen(false)}
        title={editingInv ? 'Editar item do mapa' : 'Novo item no mapa de investimentos'}
        subtitle="Apenas visão pessoal de organização, sem recomendações."
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setInvOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="inv-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="inv-form" onSubmit={handleInvSubmit} className="space-y-4">
          {iErr && <p className="text-sm font-medium text-red-700">{iErr}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Onde está *
            <input
              type="text"
              required
              value={iWhere}
              onChange={(e) => setIWhere(e.target.value)}
              placeholder="Ex.: Conta reserva, Corretora A, Previdência"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Objetivo
            <input
              type="text"
              value={iGoal}
              onChange={(e) => setIGoal(e.target.value)}
              placeholder="Ex.: Reserva de emergência, Viagem, Longo prazo"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Aporte previsto (R$)
            <input
              type="text"
              inputMode="decimal"
              value={iContribution}
              onChange={(e) => setIContribution(e.target.value)}
              placeholder="Ex.: 500,00"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Observação opcional
            <textarea
              rows={2}
              value={iNote}
              onChange={(e) => setINote(e.target.value)}
              placeholder="Anotação pessoal sobre este destino..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <NextStepFields value={iNextStep} onChange={setINextStep} />
        </form>
      </ModalSheet>

      {/* Modal Nova ideia */}
      <ModalSheet
        open={ideaOpen}
        onClose={() => setIdeaOpen(false)}
        title={editingIdea ? 'Editar ideia' : 'Nova ideia'}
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
              form="personal-idea-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="personal-idea-form" onSubmit={handleIdeaSubmit} className="space-y-4">
          {pErr && <p className="text-sm font-medium text-red-700">{pErr}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Ideia *
            <input
              type="text"
              required
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              placeholder="Descreva sua ideia de forma direta"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Área
              <select
                value={pArea}
                onChange={(e) => setPArea(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
              >
                {IDEA_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Data de revisão
              <input
                type="date"
                value={pReviewDate}
                onChange={(e) => setPReviewDate(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-slate-700">
            Próximo passo único
            <input
              type="text"
              value={pNextStepDesc}
              onChange={(e) => setPNextStepDesc(e.target.value)}
              placeholder="Ex.: Pesquisar custos ou conversar com alguém"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Nota curta (opcional)
            <textarea
              rows={2}
              value={pNote}
              onChange={(e) => setPNote(e.target.value)}
              placeholder="Contexto ou motivo da ideia..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>
        </form>
      </ModalSheet>
    </div>
  );
};

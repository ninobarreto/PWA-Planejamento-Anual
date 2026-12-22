import React, {useState} from 'react';
import {Pencil, Plus, Trash2} from 'lucide-react';
import {EmptyState} from '../components/ui/EmptyState';
import {
  isItemPendingWithoutDate,
  ItemNextStepLine,
} from '../components/ui/ItemNextStepLine';
import {ModalSheet} from '../components/ui/ModalSheet';
import {NextStepFields} from '../components/ui/NextStepFields';
import {
  CourseItem,
  CourseStatus,
  NextStep,
  ReadingItem,
  ReadingStatus,
} from '../types/planner';
import {AREA_THEMES} from '../utils/areaThemes';
import {formatDateBR, generateId, getMonthName, MONTHS_PT} from '../utils/format';

interface DesenvolvimentoViewProps {
  readings: ReadingItem[];
  courses: CourseItem[];
  onSaveReading: (item: ReadingItem) => void;
  onDeleteReading: (item: ReadingItem) => void;
  onSaveCourse: (item: CourseItem) => void;
  onDeleteCourse: (item: CourseItem) => void;
}

const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  quero_ler: 'Quero ler',
  lendo: 'Lendo',
  lido: 'Lido',
};

const COURSE_STATUS_LABELS: Record<CourseStatus, string> = {
  planejado: 'Planejado',
  em_andamento: 'Em andamento',
  concluido: 'Concluído',
  pausado: 'Pausado',
};

const EMPTY_NEXT_STEP: NextStep = {description: '', date: ''};

export const DesenvolvimentoView: React.FC<DesenvolvimentoViewProps> = ({
  readings,
  courses,
  onSaveReading,
  onDeleteReading,
  onSaveCourse,
  onDeleteCourse,
}) => {
  const [section, setSection] = useState<'leituras' | 'cursos'>('leituras');
  const [onlyPendingNoDate, setOnlyPendingNoDate] = useState(false);

  // Reading modal state
  const [readingModalOpen, setReadingModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState<ReadingItem | null>(null);
  const [rBook, setRBook] = useState('');
  const [rAuthor, setRAuthor] = useState('');
  const [rMonth, setRMonth] = useState('');
  const [rStatus, setRStatus] = useState<ReadingStatus>('quero_ler');
  const [rNote, setRNote] = useState('');
  const [rNextStep, setRNextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [rError, setRError] = useState('');

  // Course modal state
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [cName, setCName] = useState('');
  const [cArea, setCArea] = useState('');
  const [cStart, setCStart] = useState('');
  const [cEnd, setCEnd] = useState('');
  const [cHours, setCHours] = useState('');
  const [cStatus, setCStatus] = useState<CourseStatus>('planejado');
  const [cCert, setCCert] = useState(false);
  const [cNextStep, setCNextStep] = useState<NextStep>(EMPTY_NEXT_STEP);
  const [cError, setCError] = useState('');

  const openReadingForm = (item?: ReadingItem) => {
    setRError('');
    if (item) {
      setEditingReading(item);
      setRBook(item.book);
      setRAuthor(item.author);
      setRMonth(item.plannedMonth);
      setRStatus(item.status);
      setRNote(item.note);
      setRNextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingReading(null);
      setRBook('');
      setRAuthor('');
      setRMonth('');
      setRStatus('quero_ler');
      setRNote('');
      setRNextStep(EMPTY_NEXT_STEP);
    }
    setReadingModalOpen(true);
  };

  const handleReadingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rBook.trim()) {
      setRError('Informe o nome do livro.');
      return;
    }
    onSaveReading({
      id: editingReading?.id ?? generateId(),
      book: rBook.trim(),
      author: rAuthor.trim(),
      plannedMonth: rMonth,
      status: rStatus,
      note: rNote.trim(),
      nextStep: {description: rNextStep.description.trim(), date: rNextStep.date},
      isExample: editingReading?.isExample,
    });
    setReadingModalOpen(false);
  };

  const openCourseForm = (item?: CourseItem) => {
    setCError('');
    if (item) {
      setEditingCourse(item);
      setCName(item.name);
      setCArea(item.area);
      setCStart(item.plannedStart);
      setCEnd(item.plannedEnd);
      setCHours(item.hours);
      setCStatus(item.status);
      setCCert(item.certificate);
      setCNextStep(item.nextStep ?? EMPTY_NEXT_STEP);
    } else {
      setEditingCourse(null);
      setCName('');
      setCArea('');
      setCStart('');
      setCEnd('');
      setCHours('');
      setCStatus('planejado');
      setCCert(false);
      setCNextStep(EMPTY_NEXT_STEP);
    }
    setCourseModalOpen(true);
  };

  const handleCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) {
      setCError('Informe o nome do curso ou estudo.');
      return;
    }
    onSaveCourse({
      id: editingCourse?.id ?? generateId(),
      name: cName.trim(),
      area: cArea.trim(),
      plannedStart: cStart,
      plannedEnd: cEnd,
      hours: cHours.trim(),
      status: cStatus,
      certificate: cCert,
      nextStep: {description: cNextStep.description.trim(), date: cNextStep.date},
      isExample: editingCourse?.isExample,
    });
    setCourseModalOpen(false);
  };

  const filteredReadings = onlyPendingNoDate
    ? readings.filter((r) =>
        isItemPendingWithoutDate(r.nextStep, r.status === 'lido', Boolean(r.plannedMonth)),
      )
    : readings;

  const filteredCourses = onlyPendingNoDate
    ? courses.filter((c) =>
        isItemPendingWithoutDate(
          c.nextStep,
          c.status === 'concluido',
          Boolean(c.plannedStart || c.plannedEnd),
        ),
      )
    : courses;

  const theme = AREA_THEMES.desenvolvimento;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Desenvolvimento pessoal
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Organize suas leituras do ano e os cursos ou estudos planejados.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (section === 'leituras' ? openReadingForm() : openCourseForm())}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap ${theme.buttonBg}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {section === 'leituras' ? 'Nova leitura' : 'Novo curso'}
        </button>
      </div>

      {/* Controles de seção e filtro de pendências */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-xl bg-slate-300/60 p-1"
          role="tablist"
          aria-label="Seções de Desenvolvimento pessoal"
        >
          <button
            type="button"
            role="tab"
            aria-selected={section === 'leituras'}
            onClick={() => setSection('leituras')}
            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              section === 'leituras'
                ? `bg-white shadow-xs ${theme.subTabActiveText}`
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Leituras ({readings.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'cursos'}
            onClick={() => setSection('cursos')}
            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              section === 'cursos'
                ? `bg-white shadow-xs ${theme.subTabActiveText}`
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Cursos e estudos ({courses.length})
          </button>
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

      {/* Leituras do ano */}
      {section === 'leituras' && (
        <section className="space-y-3">
          {readings.length === 0 ? (
            <EmptyState
              description="Cadastre aqui os livros que você quer ler, está lendo ou já concluiu neste ano."
              actionLabel="Cadastrar primeira leitura"
              onAction={() => openReadingForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : filteredReadings.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Nenhuma leitura sem data pendente por aqui.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {filteredReadings.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900">{item.book}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                        {item.author && <span>{item.author}</span>}
                        {item.author && <span aria-hidden="true">·</span>}
                        <span
                          className={
                            item.status === 'lido'
                              ? 'font-semibold text-[#0F766E]'
                              : item.status === 'lendo'
                                ? 'font-semibold text-slate-900'
                                : 'text-slate-600'
                          }
                        >
                          {READING_STATUS_LABELS[item.status]}
                        </span>
                        {item.plannedMonth && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Previsto para {getMonthName(item.plannedMonth)}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openReadingForm(item)}
                        aria-label={`Editar ${item.book}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReading(item)}
                        aria-label={`Excluir ${item.book}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {item.note && (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.note}</p>
                  )}

                  <ItemNextStepLine
                    nextStep={item.nextStep}
                    completed={item.status === 'lido'}
                    hasPrimaryDate={Boolean(item.plannedMonth)}
                  />
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Cursos e estudos */}
      {section === 'cursos' && (
        <section className="space-y-3">
          {courses.length === 0 ? (
            <EmptyState
              description="Cadastre cursos, formações ou trilhas de estudo com datas previstas, carga horária e certificado."
              actionLabel="Cadastrar primeiro curso"
              onAction={() => openCourseForm()}
              buttonClassName={theme.buttonBg}
            />
          ) : filteredCourses.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Nenhum curso sem data pendente por aqui.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {filteredCourses.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900">{item.name}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                        {item.area && (
                          <>
                            <span>{item.area}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span
                          className={
                            item.status === 'concluido'
                              ? 'font-semibold text-[#0F766E]'
                              : item.status === 'em_andamento'
                                ? 'font-semibold text-slate-900'
                                : 'text-slate-600'
                          }
                        >
                          {COURSE_STATUS_LABELS[item.status]}
                        </span>
                        {item.hours && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.hours}h</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>Certificado: {item.certificate ? 'Sim' : 'Não'}</span>
                      </div>

                      {(item.plannedStart || item.plannedEnd) && (
                        <p className="mt-2 text-xs text-slate-500 tabular-nums">
                          {item.plannedStart ? `Início: ${formatDateBR(item.plannedStart)}` : ''}
                          {item.plannedStart && item.plannedEnd ? ' · ' : ''}
                          {item.plannedEnd ? `Fim previsto: ${formatDateBR(item.plannedEnd)}` : ''}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openCourseForm(item)}
                        aria-label={`Editar ${item.name}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCourse(item)}
                        aria-label={`Excluir ${item.name}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <ItemNextStepLine
                    nextStep={item.nextStep}
                    completed={item.status === 'concluido'}
                    hasPrimaryDate={Boolean(item.plannedStart || item.plannedEnd)}
                  />
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal Leitura */}
      <ModalSheet
        open={readingModalOpen}
        onClose={() => setReadingModalOpen(false)}
        title={editingReading ? 'Editar leitura' : 'Nova leitura'}
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setReadingModalOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="reading-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="reading-form" onSubmit={handleReadingSubmit} className="space-y-4">
          {rError && <p className="text-sm font-medium text-red-700">{rError}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Livro *
            <input
              type="text"
              required
              value={rBook}
              onChange={(e) => setRBook(e.target.value)}
              placeholder="Título do livro"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Autor
            <input
              type="text"
              value={rAuthor}
              onChange={(e) => setRAuthor(e.target.value)}
              placeholder="Nome do autor ou autora"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Mês previsto
              <select
                value={rMonth}
                onChange={(e) => setRMonth(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
              >
                <option value="">Sem mês definido</option>
                {MONTHS_PT.map((m, idx) => (
                  <option key={m} value={String(idx + 1)}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Status
              <select
                value={rStatus}
                onChange={(e) => setRStatus(e.target.value as ReadingStatus)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
              >
                <option value="quero_ler">Quero ler</option>
                <option value="lendo">Lendo</option>
                <option value="lido">Lido</option>
              </select>
            </label>
          </div>

          <label className="block text-xs font-semibold text-slate-700">
            Nota curta
            <textarea
              rows={2}
              value={rNote}
              onChange={(e) => setRNote(e.target.value)}
              placeholder="Por que escolheu ou principal ideia anotada..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <NextStepFields value={rNextStep} onChange={setRNextStep} />
        </form>
      </ModalSheet>

      {/* Modal Curso */}
      <ModalSheet
        open={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        title={editingCourse ? 'Editar curso ou estudo' : 'Novo curso ou estudo'}
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setCourseModalOpen(false)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="course-form"
              className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Salvar
            </button>
          </div>
        }
      >
        <form id="course-form" onSubmit={handleCourseSubmit} className="space-y-4">
          {cError && <p className="text-sm font-medium text-red-700">{cError}</p>}

          <label className="block text-xs font-semibold text-slate-700">
            Nome do curso ou estudo *
            <input
              type="text"
              required
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              placeholder="Ex.: Inglês conversação, Finanças pessoais"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Área
              <input
                type="text"
                value={cArea}
                onChange={(e) => setCArea(e.target.value)}
                placeholder="Ex.: Idiomas, Tecnologia, Gestão"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Carga horária (horas)
              <input
                type="text"
                inputMode="decimal"
                value={cHours}
                onChange={(e) => setCHours(e.target.value)}
                placeholder="Ex.: 20"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Início previsto
              <input
                type="date"
                value={cStart}
                onChange={(e) => setCStart(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Fim previsto
              <input
                type="date"
                value={cEnd}
                onChange={(e) => setCEnd(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Status
              <select
                value={cStatus}
                onChange={(e) => setCStatus(e.target.value as CourseStatus)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-[#0F766E] focus:outline-none"
              >
                <option value="planejado">Planejado</option>
                <option value="em_andamento">Em andamento</option>
                <option value="concluido">Concluído</option>
                <option value="pausado">Pausado</option>
              </select>
            </label>

            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 self-end rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={cCert}
                onChange={(e) => setCCert(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0F766E]"
              />
              Possui certificado
            </label>
          </div>

          <NextStepFields value={cNextStep} onChange={setCNextStep} />
        </form>
      </ModalSheet>
    </div>
  );
};

import React, {useCallback, useEffect, useState} from 'react';
import {
  BookOpen,
  Calendar,
  Compass,
  Download,
  HeartPulse,
  Receipt,
  Settings,
  WifiOff,
} from 'lucide-react';
import {ConfirmDialog} from './components/ui/ConfirmDialog';
import {InstallModal} from './components/ui/InstallModal';
import {buildExampleYearData} from './data/examples';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {usePWAInstall} from './hooks/usePWAInstall';
import {
  countAllItemsInYear,
  createEmptyDatabase,
  getYearData,
  hasAnyExampleItems,
  isValidDatabase,
  loadDatabase,
  removeExampleItemsFromYear,
  sanitizeDatabase,
  saveDatabase,
  updateYearData,
} from './store/storage';
import {
  AreaKey,
  BillItem,
  CourseItem,
  ExamItem,
  InvestmentMapItem,
  LeisureEventItem,
  LeisureIdeaItem,
  MonthlyReview,
  NutritionItem,
  PersonalIdeaItem,
  PlannerDatabase,
  ReadingItem,
  SportGoalItem,
  TabKey,
  TripItem,
  WeightEntry,
} from './types/planner';
import {AREA_THEMES} from './utils/areaThemes';
import {getTodayISO} from './utils/format';
import {AjustesView} from './views/AjustesView';
import {DesenvolvimentoView} from './views/DesenvolvimentoView';
import {FitnessView} from './views/FitnessView';
import {GestaoView} from './views/GestaoView';
import {LazerView} from './views/LazerView';
import {YearOverview} from './views/YearOverview';

interface PendingConfirm {
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}

function upsertById<T extends {id: string}>(list: T[], item: T): T[] {
  const exists = list.some((x) => x.id === item.id);
  return exists ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];
}

const MOBILE_TABS: Array<{
  key: TabKey;
  label: string;
  fullLabel: string;
  icon: React.FC<{className?: string}>;
}> = [
  {key: 'ano', label: 'Ano', fullLabel: 'Ano', icon: Calendar},
  {key: 'desenvolvimento', label: 'Desenv.', fullLabel: 'Desenvolvimento pessoal', icon: BookOpen},
  {key: 'fitness', label: 'Fitness', fullLabel: 'Fitness', icon: HeartPulse},
  {key: 'lazer', label: 'Lazer', fullLabel: 'Lazer', icon: Compass},
  {key: 'gestao', label: 'Gestão', fullLabel: 'Gestão pessoal', icon: Receipt},
];

const DESKTOP_NAV: Array<{key: TabKey; label: string}> = [
  {key: 'ano', label: 'Ano'},
  {key: 'desenvolvimento', label: 'Desenvolvimento'},
  {key: 'fitness', label: 'Fitness'},
  {key: 'lazer', label: 'Lazer'},
  {key: 'gestao', label: 'Gestão'},
  {key: 'ajustes', label: 'Ajustes'},
];

export default function App() {
  const [db, setDb] = useState<PlannerDatabase>(() => loadDatabase());
  const [activeTab, setActiveTab] = useState<TabKey>('ano');
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  const isOnline = useOnlineStatus();
  const {canNativePrompt, isInstalled, isIOS, install} = usePWAInstall();

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectedYear = db.selectedYear;
  const yearData = getYearData(db, selectedYear);
  const isYearEmpty = countAllItemsInYear(yearData) === 0;
  const hasExamples = hasAnyExampleItems(yearData);

  const mutateYear = useCallback(
    (updater: (current: typeof yearData) => typeof yearData) => {
      setDb((prev) => updateYearData(prev, prev.selectedYear, updater));
    },
    [],
  );

  const handleInstallClick = async () => {
    if (isInstalled) {
      setInstallModalOpen(true);
      return;
    }
    if (canNativePrompt) {
      const accepted = await install();
      if (accepted) {
        showToast('Planejamento Anual instalado com sucesso.');
      }
      return;
    }
    setInstallModalOpen(true);
  };

  const handleLoadExamples = () => {
    const exampleData = buildExampleYearData(selectedYear);
    mutateYear((cur) => ({
      readings: [...cur.readings.filter((i) => !i.isExample), ...exampleData.readings],
      courses: [...cur.courses.filter((i) => !i.isExample), ...exampleData.courses],
      sportGoals: [...cur.sportGoals.filter((i) => !i.isExample), ...exampleData.sportGoals],
      weights: [...cur.weights.filter((i) => !i.isExample), ...exampleData.weights],
      exams: [...cur.exams.filter((i) => !i.isExample), ...exampleData.exams],
      nutrition: [...cur.nutrition.filter((i) => !i.isExample), ...exampleData.nutrition],
      trips: [...cur.trips.filter((i) => !i.isExample), ...exampleData.trips],
      leisureEvents: [
        ...cur.leisureEvents.filter((i) => !i.isExample),
        ...exampleData.leisureEvents,
      ],
      leisureIdeas: [
        ...cur.leisureIdeas.filter((i) => !i.isExample),
        ...exampleData.leisureIdeas,
      ],
      bills: [...cur.bills.filter((i) => !i.isExample), ...exampleData.bills],
      investments: [...cur.investments.filter((i) => !i.isExample), ...exampleData.investments],
      personalIdeas: [
        ...cur.personalIdeas.filter((i) => !i.isExample),
        ...exampleData.personalIdeas,
      ],
      monthlyReviews: {
        ...exampleData.monthlyReviews,
        ...cur.monthlyReviews,
      },
    }));
    showToast('Itens [Exemplo] carregados neste ano.');
  };

  const handleRemoveExamples = () => {
    setConfirmState({
      title: 'Remover itens [Exemplo]',
      message:
        'Os itens marcados como [Exemplo] serão removidos deste ano. Seus cadastros pessoais continuam intactos.',
      confirmLabel: 'Remover exemplos',
      destructive: true,
      onConfirm: () => {
        setDb((prev) => ({
          ...updateYearData(prev, prev.selectedYear, (cur) => removeExampleItemsFromYear(cur)),
          userCleared: true,
        }));
        setConfirmState(null);
        showToast('Itens [Exemplo] removidos.');
      },
    });
  };

  const handleExportBackup = () => {
    try {
      const json = JSON.stringify(db, null, 2);
      const blob = new Blob([json], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `planejamento-anual-backup-${getTodayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Backup exportado com sucesso.');
    } catch {
      showToast('Não foi possível exportar o backup.');
    }
  };

  const handleSelectRestoreFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isValidDatabase(parsed)) {
          showToast('Arquivo inválido. Escolha um backup gerado por este app.');
          return;
        }
        const sanitized = sanitizeDatabase(parsed, new Date().getFullYear());
        setConfirmState({
          title: 'Restaurar backup',
          message:
            'Os dados atuais deste aparelho serão substituídos pelos registros do arquivo selecionado. Deseja continuar?',
          confirmLabel: 'Restaurar agora',
          destructive: false,
          onConfirm: () => {
            setDb(sanitized);
            setConfirmState(null);
            showToast('Backup restaurado com sucesso.');
          },
        });
      } catch {
        showToast('Não foi possível ler o arquivo de backup.');
      }
    };
    reader.readAsText(file);
  };

  const handleRequestClearAll = () => {
    setConfirmState({
      title: 'Limpar todos os dados',
      message:
        'Todos os registros de todos os anos serão apagados deste aparelho. Se quiser guardar uma cópia antes, use Backup (exportar).',
      confirmLabel: 'Limpar tudo',
      destructive: true,
      onConfirm: () => {
        setDb(createEmptyDatabase(new Date().getFullYear(), true));
        setConfirmState(null);
        showToast('Dados apagados. O aplicativo voltou ao estado vazio.');
      },
    });
  };

  // CRUD handlers for each entity
  const saveReading = (item: ReadingItem) => {
    mutateYear((cur) => ({...cur, readings: upsertById(cur.readings, item)}));
    showToast('Leitura salva.');
  };
  const deleteReading = (item: ReadingItem) => {
    setConfirmState({
      title: 'Excluir leitura',
      message: `Deseja excluir "${item.book}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({...cur, readings: cur.readings.filter((r) => r.id !== item.id)}));
        setConfirmState(null);
        showToast('Leitura excluída.');
      },
    });
  };

  const saveCourse = (item: CourseItem) => {
    mutateYear((cur) => ({...cur, courses: upsertById(cur.courses, item)}));
    showToast('Curso salvo.');
  };
  const deleteCourse = (item: CourseItem) => {
    setConfirmState({
      title: 'Excluir curso ou estudo',
      message: `Deseja excluir "${item.name}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({...cur, courses: cur.courses.filter((c) => c.id !== item.id)}));
        setConfirmState(null);
        showToast('Curso excluído.');
      },
    });
  };

  const saveSportGoal = (item: SportGoalItem) => {
    mutateYear((cur) => ({...cur, sportGoals: upsertById(cur.sportGoals, item)}));
    showToast('Meta de esporte salva.');
  };
  const deleteSportGoal = (item: SportGoalItem) => {
    setConfirmState({
      title: 'Excluir meta de esporte',
      message: `Deseja excluir "${item.modality}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({
          ...cur,
          sportGoals: cur.sportGoals.filter((s) => s.id !== item.id),
        }));
        setConfirmState(null);
        showToast('Meta excluída.');
      },
    });
  };

  const saveWeight = (item: WeightEntry) => {
    mutateYear((cur) => ({...cur, weights: upsertById(cur.weights, item)}));
    showToast('Registro de peso salvo.');
  };
  const deleteWeight = (item: WeightEntry) => {
    setConfirmState({
      title: 'Excluir registro de peso',
      message: 'Deseja excluir este registro de peso? Esta ação não pode ser desfeita.',
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({...cur, weights: cur.weights.filter((w) => w.id !== item.id)}));
        setConfirmState(null);
        showToast('Registro de peso excluído.');
      },
    });
  };

  const saveExam = (item: ExamItem) => {
    mutateYear((cur) => ({...cur, exams: upsertById(cur.exams, item)}));
    showToast('Exame ou consulta salvo.');
  };
  const deleteExam = (item: ExamItem) => {
    setConfirmState({
      title: 'Excluir exame ou consulta',
      message: `Deseja excluir "${item.type}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({...cur, exams: cur.exams.filter((e) => e.id !== item.id)}));
        setConfirmState(null);
        showToast('Exame excluído.');
      },
    });
  };

  const saveNutrition = (item: NutritionItem) => {
    mutateYear((cur) => ({...cur, nutrition: upsertById(cur.nutrition, item)}));
    showToast('Hábito alimentar salvo.');
  };
  const deleteNutrition = (item: NutritionItem) => {
    setConfirmState({
      title: 'Excluir hábito alimentar',
      message: `Deseja excluir "${item.weeklyPlan}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({
          ...cur,
          nutrition: cur.nutrition.filter((n) => n.id !== item.id),
        }));
        setConfirmState(null);
        showToast('Hábito excluído.');
      },
    });
  };

  const saveTrip = (item: TripItem) => {
    mutateYear((cur) => ({...cur, trips: upsertById(cur.trips, item)}));
    showToast('Viagem salva.');
  };
  const deleteTrip = (item: TripItem) => {
    setConfirmState({
      title: 'Excluir viagem',
      message: `Deseja excluir a viagem para "${item.destination}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({...cur, trips: cur.trips.filter((t) => t.id !== item.id)}));
        setConfirmState(null);
        showToast('Viagem excluída.');
      },
    });
  };

  const saveLeisureEvent = (item: LeisureEventItem) => {
    mutateYear((cur) => ({...cur, leisureEvents: upsertById(cur.leisureEvents, item)}));
    showToast('Programa de lazer salvo.');
  };
  const deleteLeisureEvent = (item: LeisureEventItem) => {
    setConfirmState({
      title: 'Excluir programa de lazer',
      message: `Deseja excluir "${item.title}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({
          ...cur,
          leisureEvents: cur.leisureEvents.filter((e) => e.id !== item.id),
        }));
        setConfirmState(null);
        showToast('Programa excluído.');
      },
    });
  };

  const saveLeisureIdea = (item: LeisureIdeaItem) => {
    mutateYear((cur) => ({...cur, leisureIdeas: upsertById(cur.leisureIdeas, item)}));
    showToast('Ideia de lazer salva.');
  };
  const deleteLeisureIdea = (item: LeisureIdeaItem) => {
    setConfirmState({
      title: 'Excluir ideia de lazer',
      message: `Deseja excluir "${item.title}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({
          ...cur,
          leisureIdeas: cur.leisureIdeas.filter((i) => i.id !== item.id),
        }));
        setConfirmState(null);
        showToast('Ideia excluída.');
      },
    });
  };

  const saveBill = (item: BillItem) => {
    mutateYear((cur) => ({...cur, bills: upsertById(cur.bills, item)}));
    showToast('Conta salva.');
  };
  const deleteBill = (item: BillItem) => {
    setConfirmState({
      title: 'Excluir conta',
      message: `Deseja excluir "${item.name}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({...cur, bills: cur.bills.filter((b) => b.id !== item.id)}));
        setConfirmState(null);
        showToast('Conta excluída.');
      },
    });
  };

  const saveInvestment = (item: InvestmentMapItem) => {
    mutateYear((cur) => ({...cur, investments: upsertById(cur.investments, item)}));
    showToast('Item do mapa salvo.');
  };
  const deleteInvestment = (item: InvestmentMapItem) => {
    setConfirmState({
      title: 'Excluir item do mapa',
      message: `Deseja excluir "${item.where}" do mapa de investimentos? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({
          ...cur,
          investments: cur.investments.filter((i) => i.id !== item.id),
        }));
        setConfirmState(null);
        showToast('Item excluído.');
      },
    });
  };

  const savePersonalIdea = (item: PersonalIdeaItem) => {
    mutateYear((cur) => ({...cur, personalIdeas: upsertById(cur.personalIdeas, item)}));
    showToast('Ideia salva.');
  };
  const deletePersonalIdea = (item: PersonalIdeaItem) => {
    setConfirmState({
      title: 'Excluir ideia',
      message: `Deseja excluir "${item.title}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      onConfirm: () => {
        mutateYear((cur) => ({
          ...cur,
          personalIdeas: cur.personalIdeas.filter((i) => i.id !== item.id),
        }));
        setConfirmState(null);
        showToast('Ideia excluída.');
      },
    });
  };

  const handleUpdateMonthlyReview = (monthKey: string, review: MonthlyReview) => {
    mutateYear((cur) => ({
      ...cur,
      monthlyReviews: {
        ...cur.monthlyReviews,
        [monthKey]: review,
      },
    }));
  };

  const navigateTo = (tab: TabKey) => {
    setActiveTab(tab);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const getTabActiveClasses = (key: TabKey) => {
    if (key === 'ano' || key === 'ajustes') {
      return {text: 'text-[#0F766E]', bar: 'bg-[#0F766E]'};
    }
    const theme = AREA_THEMES[key];
    return {text: theme.tabActiveText, bar: theme.tabActiveIndicator};
  };

  return (
    <div className="min-h-screen bg-[#E6ECF2] text-[#0F172A]">
      {/* Cabeçalho compacto no topo (mobile + desktop 3 zonas) */}
      <header className="sticky top-0 z-30 border-b border-slate-300/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6 lg:gap-8">
          {/* Zona 1: Marca em linha única */}
          <button
            type="button"
            onClick={() => navigateTo('ano')}
            className="font-display min-h-[44px] truncate text-left text-[15px] font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg"
          >
            Planejamento Anual
          </button>

          {/* Zona 2: Navegação desktop em linha única */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-5 md:flex"
          >
            {DESKTOP_NAV.map((item) => {
              const isActive = activeTab === item.key;
              const activeColors = getTabActiveClasses(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateTo(item.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative min-h-[44px] px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? `font-semibold ${activeColors.text}`
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className={`absolute right-0 bottom-0 left-0 h-0.5 rounded-full ${activeColors.bar}`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: Ação principal "Instalar app" + acesso a Ajustes no mobile */}
          <div className="flex shrink-0 items-center gap-1">
            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-[#0F766E] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap shrink-0 sm:gap-1.5 sm:px-3.5 sm:text-sm"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Instalar app</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => navigateTo('ajustes')}
              aria-label="Ajustes"
              aria-current={activeTab === 'ajustes' ? 'page' : undefined}
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors md:hidden ${
                activeTab === 'ajustes'
                  ? 'bg-[#F0FDFA] text-[#0F766E]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 md:pt-7 md:pb-12">
        {activeTab === 'ano' && (
          <YearOverview
            year={selectedYear}
            data={yearData}
            isYearEmpty={isYearEmpty}
            hasExamples={hasExamples}
            onChangeYear={(nextYear) => setDb((prev) => ({...prev, selectedYear: nextYear}))}
            onNavigateArea={(area: AreaKey) => navigateTo(area)}
            onUpdateMonthlyReview={handleUpdateMonthlyReview}
            onLoadExamples={handleLoadExamples}
            onRemoveExamples={handleRemoveExamples}
          />
        )}

        {activeTab === 'desenvolvimento' && (
          <DesenvolvimentoView
            readings={yearData.readings}
            courses={yearData.courses}
            onSaveReading={saveReading}
            onDeleteReading={deleteReading}
            onSaveCourse={saveCourse}
            onDeleteCourse={deleteCourse}
          />
        )}

        {activeTab === 'fitness' && (
          <FitnessView
            sportGoals={yearData.sportGoals}
            weights={yearData.weights}
            exams={yearData.exams}
            nutrition={yearData.nutrition}
            onSaveSportGoal={saveSportGoal}
            onDeleteSportGoal={deleteSportGoal}
            onSaveWeight={saveWeight}
            onDeleteWeight={deleteWeight}
            onSaveExam={saveExam}
            onDeleteExam={deleteExam}
            onSaveNutrition={saveNutrition}
            onDeleteNutrition={deleteNutrition}
          />
        )}

        {activeTab === 'lazer' && (
          <LazerView
            trips={yearData.trips}
            leisureEvents={yearData.leisureEvents}
            leisureIdeas={yearData.leisureIdeas}
            onSaveTrip={saveTrip}
            onDeleteTrip={deleteTrip}
            onSaveEvent={saveLeisureEvent}
            onDeleteEvent={deleteLeisureEvent}
            onSaveIdea={saveLeisureIdea}
            onDeleteIdea={deleteLeisureIdea}
          />
        )}

        {activeTab === 'gestao' && (
          <GestaoView
            bills={yearData.bills}
            investments={yearData.investments}
            personalIdeas={yearData.personalIdeas}
            onSaveBill={saveBill}
            onDeleteBill={deleteBill}
            onSaveInvestment={saveInvestment}
            onDeleteInvestment={deleteInvestment}
            onSavePersonalIdea={savePersonalIdea}
            onDeletePersonalIdea={deletePersonalIdea}
          />
        )}

        {activeTab === 'ajustes' && (
          <AjustesView
            year={selectedYear}
            hasExamples={hasExamples}
            isInstalled={isInstalled}
            isOnline={isOnline}
            onExportBackup={handleExportBackup}
            onSelectRestoreFile={handleSelectRestoreFile}
            onInstallApp={handleInstallClick}
            onRequestClearAll={handleRequestClearAll}
            onLoadExamples={handleLoadExamples}
            onRemoveExamples={handleRemoveExamples}
          />
        )}
      </main>

      {/* Barra inferior fixa no celular (zona do polegar, 5 abas nítidas) */}
      <nav
        aria-label="Navegação inferior"
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-300/80 bg-white/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid h-15 grid-cols-5 items-stretch">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            const activeColors = getTabActiveClasses(tab.key);
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => navigateTo(tab.key)}
                aria-label={tab.fullLabel}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                  isActive ? activeColors.text : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {isActive && (
                  <span
                    className={`absolute top-0 right-3 left-3 h-0.5 rounded-full ${activeColors.bar}`}
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span
                  className={`text-[11px] leading-tight whitespace-nowrap ${
                    isActive ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Aviso discreto de modo offline (aparece somente sem conexão) */}
      {!isOnline && (
        <div
          role="status"
          className="fixed right-4 bottom-20 z-40 inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-sm md:bottom-5"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Sem internet — dados salvos neste aparelho</span>
        </div>
      )}

      {/* Toast discreto de confirmação */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg whitespace-nowrap md:bottom-6"
        >
          {toast}
        </div>
      )}

      {/* Diálogo de confirmação de exclusão / restauração / limpeza */}
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        destructive={confirmState?.destructive ?? true}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      {/* Modal de instalação PWA */}
      <InstallModal
        open={installModalOpen}
        isIOS={isIOS}
        isInstalled={isInstalled}
        canNativePrompt={canNativePrompt}
        onNativeInstall={async () => {
          const ok = await install();
          if (ok) {
            setInstallModalOpen(false);
            showToast('Planejamento Anual instalado com sucesso.');
          }
        }}
        onClose={() => setInstallModalOpen(false)}
      />
    </div>
  );
}

export type AreaKey = 'desenvolvimento' | 'fitness' | 'lazer' | 'gestao';
export type TabKey = 'ano' | AreaKey | 'ajustes';

export interface NextStep {
  description: string;
  date: string; // YYYY-MM-DD or ''
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export type ReadingStatus = 'quero_ler' | 'lendo' | 'lido';

export interface ReadingItem {
  id: string;
  book: string;
  author: string;
  plannedMonth: string; // '1'..'12' or ''
  status: ReadingStatus;
  note: string;
  nextStep: NextStep;
  isExample?: boolean;
}

export type CourseStatus = 'planejado' | 'em_andamento' | 'concluido' | 'pausado';

export interface CourseItem {
  id: string;
  name: string;
  area: string;
  plannedStart: string; // YYYY-MM-DD or ''
  plannedEnd: string; // YYYY-MM-DD or ''
  hours: string;
  status: CourseStatus;
  certificate: boolean;
  nextStep: NextStep;
  isExample?: boolean;
}

export interface SportGoalItem {
  id: string;
  modality: string;
  weeklyFrequency: string;
  measurableGoal: string;
  achieved: boolean;
  nextStep: NextStep;
  isExample?: boolean;
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  note: string;
  nextStep: NextStep;
  isExample?: boolean;
}

export interface ExamItem {
  id: string;
  type: string;
  date: string; // YYYY-MM-DD or ''
  location: string;
  resultNote: string;
  nextReturnDate: string; // YYYY-MM-DD or ''
  nextStep: NextStep;
  isExample?: boolean;
}

export interface NutritionItem {
  id: string;
  weeklyPlan: string;
  items: ChecklistItem[];
  nextStep: NextStep;
  isExample?: boolean;
}

export interface TripItem {
  id: string;
  destination: string;
  period: string;
  startDate: string; // YYYY-MM-DD or '' (para ordenação nos próximos compromissos)
  budget: number | null;
  booked: boolean;
  checklist: ChecklistItem[];
  nextStep: NextStep;
  isExample?: boolean;
}

export interface LeisureEventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD or ''
  withWhom: string;
  estimatedCost: number | null;
  done: boolean;
  nextStep: NextStep;
  isExample?: boolean;
}

export interface LeisureIdeaItem {
  id: string;
  title: string;
  note: string;
  season: string;
  nextStep: NextStep;
  isExample?: boolean;
}

export interface BillItem {
  id: string;
  name: string;
  amount: number | null;
  dueDay: number; // 1..31
  paid: boolean;
  recurring: boolean;
  nextStep: NextStep;
  isExample?: boolean;
}

export interface InvestmentMapItem {
  id: string;
  where: string;
  goal: string;
  plannedContribution: number | null;
  note: string;
  nextStep: NextStep;
  isExample?: boolean;
}

export interface PersonalIdeaItem {
  id: string;
  title: string;
  area: string;
  nextStepDescription: string;
  reviewDate: string; // YYYY-MM-DD or ''
  note: string;
  isExample?: boolean;
}

export interface MonthlyReview {
  happened: string;
  didNotHappen: string;
  nextSteps: {
    desenvolvimento: string;
    fitness: string;
    lazer: string;
    gestao: string;
  };
}

export interface YearData {
  readings: ReadingItem[];
  courses: CourseItem[];
  sportGoals: SportGoalItem[];
  weights: WeightEntry[];
  exams: ExamItem[];
  nutrition: NutritionItem[];
  trips: TripItem[];
  leisureEvents: LeisureEventItem[];
  leisureIdeas: LeisureIdeaItem[];
  bills: BillItem[];
  investments: InvestmentMapItem[];
  personalIdeas: PersonalIdeaItem[];
  monthlyReviews: Record<string, MonthlyReview>; // key '1'..'12'
}

export interface PlannerDatabase {
  version: number;
  selectedYear: number;
  userCleared?: boolean;
  years: Record<string, YearData>;
}

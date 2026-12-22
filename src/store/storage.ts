import {buildExampleYearData} from '../data/examples';
import {MonthlyReview, PlannerDatabase, YearData} from '../types/planner';

export const STORAGE_KEY = 'planejamento_anual_v1';
export const SCHEMA_VERSION = 2;

export function createEmptyMonthlyReview(): MonthlyReview {
  return {
    happened: '',
    didNotHappen: '',
    nextSteps: {
      desenvolvimento: '',
      fitness: '',
      lazer: '',
      gestao: '',
    },
  };
}

export function createEmptyYearData(): YearData {
  return {
    readings: [],
    courses: [],
    sportGoals: [],
    weights: [],
    exams: [],
    nutrition: [],
    trips: [],
    leisureEvents: [],
    leisureIdeas: [],
    bills: [],
    investments: [],
    personalIdeas: [],
    monthlyReviews: {},
  };
}

export function createEmptyDatabase(
  year = new Date().getFullYear(),
  userCleared = false,
): PlannerDatabase {
  return {
    version: SCHEMA_VERSION,
    selectedYear: year,
    userCleared,
    years: {},
  };
}

export function createSeededExampleDatabase(year = new Date().getFullYear()): PlannerDatabase {
  return {
    version: SCHEMA_VERSION,
    selectedYear: year,
    userCleared: false,
    years: {
      [String(year)]: buildExampleYearData(year),
    },
  };
}

export function getYearData(db: PlannerDatabase, year: number): YearData {
  return db.years[String(year)] ?? createEmptyYearData();
}

export function updateYearData(
  db: PlannerDatabase,
  year: number,
  updater: (current: YearData) => YearData,
): PlannerDatabase {
  const key = String(year);
  const current = db.years[key] ?? createEmptyYearData();
  const next = updater(current);
  return {
    ...db,
    years: {
      ...db.years,
      [key]: next,
    },
  };
}

export function loadDatabase(): PlannerDatabase {
  const currentYear = new Date().getFullYear();
  if (typeof window === 'undefined') {
    return createSeededExampleDatabase(currentYear);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createSeededExampleDatabase(currentYear);
    }
    const parsed = JSON.parse(raw);
    if (!isValidDatabase(parsed)) {
      return createSeededExampleDatabase(currentYear);
    }
    const sanitized = sanitizeDatabase(parsed, currentYear);
    const totalAllYears = Object.values(sanitized.years).reduce(
      (sum, y) => sum + countAllItemsInYear(y),
      0,
    );
    if (totalAllYears === 0 && !sanitized.userCleared) {
      return createSeededExampleDatabase(sanitized.selectedYear);
    }
    return sanitized;
  } catch {
    return createSeededExampleDatabase(currentYear);
  }
}

export function saveDatabase(db: PlannerDatabase): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Quota exceeded or private browsing restricted
  }
}

export function getStorageByteSize(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    return new Blob([raw]).size;
  } catch {
    return 0;
  }
}

export function isValidDatabase(input: unknown): input is PlannerDatabase {
  if (!input || typeof input !== 'object') return false;
  const obj = input as Record<string, unknown>;
  if (typeof obj.version !== 'number') return false;
  if (typeof obj.years !== 'object' || obj.years === null || Array.isArray(obj.years)) return false;
  return true;
}

export function sanitizeDatabase(input: PlannerDatabase, fallbackYear: number): PlannerDatabase {
  const years: Record<string, YearData> = {};
  for (const [k, v] of Object.entries(input.years || {})) {
    if (!v || typeof v !== 'object') continue;
    const raw = v as Partial<YearData>;
    years[k] = {
      readings: Array.isArray(raw.readings) ? raw.readings : [],
      courses: Array.isArray(raw.courses) ? raw.courses : [],
      sportGoals: Array.isArray(raw.sportGoals) ? raw.sportGoals : [],
      weights: Array.isArray(raw.weights) ? raw.weights : [],
      exams: Array.isArray(raw.exams) ? raw.exams : [],
      nutrition: Array.isArray(raw.nutrition) ? raw.nutrition : [],
      trips: Array.isArray(raw.trips) ? raw.trips : [],
      leisureEvents: Array.isArray(raw.leisureEvents) ? raw.leisureEvents : [],
      leisureIdeas: Array.isArray(raw.leisureIdeas) ? raw.leisureIdeas : [],
      bills: Array.isArray(raw.bills) ? raw.bills : [],
      investments: Array.isArray(raw.investments) ? raw.investments : [],
      personalIdeas: Array.isArray(raw.personalIdeas) ? raw.personalIdeas : [],
      monthlyReviews:
        raw.monthlyReviews && typeof raw.monthlyReviews === 'object' ? raw.monthlyReviews : {},
    };
  }
  const selectedYear =
    typeof input.selectedYear === 'number' && input.selectedYear >= 2000 && input.selectedYear <= 2100
      ? input.selectedYear
      : fallbackYear;

  return {
    version: SCHEMA_VERSION,
    selectedYear,
    userCleared: Boolean(input.userCleared),
    years,
  };
}

export function countAllItemsInYear(data: YearData): number {
  return (
    data.readings.length +
    data.courses.length +
    data.sportGoals.length +
    data.weights.length +
    data.exams.length +
    data.nutrition.length +
    data.trips.length +
    data.leisureEvents.length +
    data.leisureIdeas.length +
    data.bills.length +
    data.investments.length +
    data.personalIdeas.length
  );
}

export function hasAnyExampleItems(data: YearData): boolean {
  const lists = [
    data.readings,
    data.courses,
    data.sportGoals,
    data.weights,
    data.exams,
    data.nutrition,
    data.trips,
    data.leisureEvents,
    data.leisureIdeas,
    data.bills,
    data.investments,
    data.personalIdeas,
  ];
  if (lists.some((list) => list.some((item) => item.isExample))) {
    return true;
  }
  return Object.values(data.monthlyReviews).some(
    (rev) =>
      rev.happened.startsWith('[Exemplo]') ||
      rev.didNotHappen.startsWith('[Exemplo]') ||
      Object.values(rev.nextSteps).some((s) => s.startsWith('[Exemplo]')),
  );
}

export function removeExampleItemsFromYear(data: YearData): YearData {
  const cleanedReviews: Record<string, MonthlyReview> = {};
  for (const [m, rev] of Object.entries(data.monthlyReviews)) {
    const isExampleRev =
      rev.happened.startsWith('[Exemplo]') &&
      (rev.didNotHappen === '' || rev.didNotHappen.startsWith('[Exemplo]'));
    if (!isExampleRev) {
      cleanedReviews[m] = rev;
    }
  }
  return {
    readings: data.readings.filter((i) => !i.isExample),
    courses: data.courses.filter((i) => !i.isExample),
    sportGoals: data.sportGoals.filter((i) => !i.isExample),
    weights: data.weights.filter((i) => !i.isExample),
    exams: data.exams.filter((i) => !i.isExample),
    nutrition: data.nutrition.filter((i) => !i.isExample),
    trips: data.trips.filter((i) => !i.isExample),
    leisureEvents: data.leisureEvents.filter((i) => !i.isExample),
    leisureIdeas: data.leisureIdeas.filter((i) => !i.isExample),
    bills: data.bills.filter((i) => !i.isExample),
    investments: data.investments.filter((i) => !i.isExample),
    personalIdeas: data.personalIdeas.filter((i) => !i.isExample),
    monthlyReviews: cleanedReviews,
  };
}

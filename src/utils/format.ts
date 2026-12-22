export const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const MONTHS_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatCurrencyBRL(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Sem valor';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDateBR(isoDate: string | undefined | null): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

export function formatShortDateBR(isoDate: string | undefined | null): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) return isoDate;
  return `${day} ${MONTHS_SHORT_PT[monthIdx]}`;
}

export function getMonthName(monthValue: string): string {
  const num = parseInt(monthValue, 10);
  if (Number.isNaN(num) || num < 1 || num > 12) return '';
  return MONTHS_PT[num - 1];
}

export function parseNumberInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/\./g, '').replace(',', '.');
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysUntilDate(isoDate: string): number | null {
  if (!isoDate) return null;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export interface BillDueStatus {
  daysDiff: number; // <0 atrasada no mês, 0 vence hoje, 1..7 vence em breve
  isUrgent: boolean;
  label: string;
  tone: 'overdue' | 'soon' | 'normal' | 'paid';
}

export function getBillDueStatus(dueDay: number, paid: boolean): BillDueStatus {
  if (paid) {
    return {
      daysDiff: 999,
      isUrgent: false,
      label: 'Paga',
      tone: 'paid',
    };
  }
  const now = new Date();
  const todayDay = now.getDate();
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const clampedDue = Math.min(Math.max(1, dueDay), lastDayOfMonth);
  const diff = clampedDue - todayDay;

  if (diff < 0) {
    return {
      daysDiff: diff,
      isUrgent: true,
      label: `Venceu há ${Math.abs(diff)} ${Math.abs(diff) === 1 ? 'dia' : 'dias'}`,
      tone: 'overdue',
    };
  }
  if (diff === 0) {
    return {
      daysDiff: 0,
      isUrgent: true,
      label: 'Vence hoje',
      tone: 'overdue',
    };
  }
  if (diff <= 7) {
    return {
      daysDiff: diff,
      isUrgent: true,
      label: `Vence em ${diff} ${diff === 1 ? 'dia' : 'dias'}`,
      tone: 'soon',
    };
  }
  return {
    daysDiff: diff,
    isUrgent: false,
    label: `Dia ${clampedDue}`,
    tone: 'normal',
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1).replace('.', ',')} KB`;
  return `${(kb / 1024).toFixed(2).replace('.', ',')} MB`;
}

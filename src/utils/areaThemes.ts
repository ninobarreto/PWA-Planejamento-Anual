import {AreaKey} from '../types/planner';

export interface AreaTheme {
  cardSurface: string;
  cardBorder: string;
  cardHover: string;
  iconBg: string;
  iconText: string;
  barBg: string;
  barTrack: string;
  accentText: string;
  buttonBg: string;
  tabActiveText: string;
  tabActiveIndicator: string;
  subTabActiveText: string;
  inputFocus: string;
}

export const AREA_THEMES: Record<AreaKey, AreaTheme> = {
  desenvolvimento: {
    cardSurface: 'bg-white',
    cardBorder: 'border-indigo-200/80',
    cardHover: 'hover:border-indigo-400 hover:bg-indigo-50/40',
    iconBg: 'bg-indigo-100',
    iconText: 'text-indigo-700',
    barBg: 'bg-indigo-600',
    barTrack: 'bg-indigo-100',
    accentText: 'text-indigo-700',
    buttonBg: 'bg-indigo-700 hover:bg-indigo-800',
    tabActiveText: 'text-indigo-700',
    tabActiveIndicator: 'bg-indigo-700',
    subTabActiveText: 'text-indigo-700',
    inputFocus: 'focus:border-indigo-700',
  },
  fitness: {
    cardSurface: 'bg-white',
    cardBorder: 'border-emerald-200/80',
    cardHover: 'hover:border-emerald-400 hover:bg-emerald-50/40',
    iconBg: 'bg-emerald-100',
    iconText: 'text-emerald-700',
    barBg: 'bg-emerald-600',
    barTrack: 'bg-emerald-100',
    accentText: 'text-emerald-700',
    buttonBg: 'bg-emerald-700 hover:bg-emerald-800',
    tabActiveText: 'text-emerald-700',
    tabActiveIndicator: 'bg-emerald-700',
    subTabActiveText: 'text-emerald-700',
    inputFocus: 'focus:border-emerald-700',
  },
  lazer: {
    cardSurface: 'bg-white',
    cardBorder: 'border-amber-200/90',
    cardHover: 'hover:border-amber-400 hover:bg-amber-50/40',
    iconBg: 'bg-amber-100',
    iconText: 'text-amber-800',
    barBg: 'bg-amber-600',
    barTrack: 'bg-amber-100',
    accentText: 'text-amber-800',
    buttonBg: 'bg-amber-700 hover:bg-amber-800',
    tabActiveText: 'text-amber-800',
    tabActiveIndicator: 'bg-amber-700',
    subTabActiveText: 'text-amber-800',
    inputFocus: 'focus:border-amber-700',
  },
  gestao: {
    cardSurface: 'bg-white',
    cardBorder: 'border-cyan-200/90',
    cardHover: 'hover:border-cyan-400 hover:bg-cyan-50/40',
    iconBg: 'bg-cyan-100',
    iconText: 'text-cyan-800',
    barBg: 'bg-cyan-700',
    barTrack: 'bg-cyan-100',
    accentText: 'text-cyan-800',
    buttonBg: 'bg-cyan-700 hover:bg-cyan-800',
    tabActiveText: 'text-cyan-800',
    tabActiveIndicator: 'bg-cyan-700',
    subTabActiveText: 'text-cyan-800',
    inputFocus: 'focus:border-cyan-700',
  },
};

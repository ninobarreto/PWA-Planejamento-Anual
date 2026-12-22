import {isItemPendingWithoutDate} from '../components/ui/ItemNextStepLine';
import {AreaKey, YearData} from '../types/planner';
import {daysUntilDate, getBillDueStatus} from './format';

export interface AreaSummary {
  key: AreaKey;
  title: string;
  totalItems: number;
  completedItems: number;
  progressPercent: number;
  pendingNoDateCount: number;
  summaryLine: string;
}

export function getAreaSummaries(data: YearData): AreaSummary[] {
  // 1. Desenvolvimento pessoal
  const devTotal = data.readings.length + data.courses.length;
  const devCompleted =
    data.readings.filter((r) => r.status === 'lido').length +
    data.courses.filter((c) => c.status === 'concluido').length;
  const devPendingNoDate =
    data.readings.filter((r) =>
      isItemPendingWithoutDate(r.nextStep, r.status === 'lido', Boolean(r.plannedMonth)),
    ).length +
    data.courses.filter((c) =>
      isItemPendingWithoutDate(
        c.nextStep,
        c.status === 'concluido',
        Boolean(c.plannedStart || c.plannedEnd),
      ),
    ).length;

  // 2. Fitness
  const fitTotal =
    data.sportGoals.length + data.weights.length + data.exams.length + data.nutrition.length;
  const fitGoalTotal = data.sportGoals.length + data.exams.length;
  const fitGoalDone =
    data.sportGoals.filter((s) => s.achieved).length +
    data.exams.filter((e) => Boolean(e.resultNote.trim())).length;
  const fitPendingNoDate =
    data.sportGoals.filter((s) => isItemPendingWithoutDate(s.nextStep, s.achieved, false)).length +
    data.exams.filter((e) =>
      isItemPendingWithoutDate(e.nextStep, false, Boolean(e.date || e.nextReturnDate)),
    ).length +
    data.nutrition.filter((n) => isItemPendingWithoutDate(n.nextStep, false, false)).length;

  // 3. Lazer
  const lazTotal = data.trips.length + data.leisureEvents.length + data.leisureIdeas.length;
  const lazCompleted =
    data.trips.filter((t) => t.booked).length +
    data.leisureEvents.filter((e) => e.done).length;
  const lazTrackable = data.trips.length + data.leisureEvents.length;
  const lazPendingNoDate =
    data.trips.filter((t) =>
      isItemPendingWithoutDate(t.nextStep, false, Boolean(t.startDate || t.period.trim())),
    ).length +
    data.leisureEvents.filter((e) =>
      isItemPendingWithoutDate(e.nextStep, e.done, Boolean(e.date)),
    ).length +
    data.leisureIdeas.filter((i) => isItemPendingWithoutDate(i.nextStep, false, false)).length;

  // 4. Gestão pessoal
  const gesTotal = data.bills.length + data.investments.length + data.personalIdeas.length;
  const gesPaidBills = data.bills.filter((b) => b.paid).length;
  const gesPendingNoDate =
    data.bills.filter((b) => isItemPendingWithoutDate(b.nextStep, b.paid, true)).length +
    data.investments.filter((i) => isItemPendingWithoutDate(i.nextStep, false, false)).length +
    data.personalIdeas.filter((i) => !i.reviewDate).length;

  const pct = (done: number, total: number) =>
    total === 0 ? 0 : Math.round((done / total) * 100);

  return [
    {
      key: 'desenvolvimento',
      title: 'Desenvolvimento pessoal',
      totalItems: devTotal,
      completedItems: devCompleted,
      progressPercent: pct(devCompleted, devTotal),
      pendingNoDateCount: devPendingNoDate,
      summaryLine:
        devTotal === 0
          ? 'Nenhum item cadastrado'
          : `${devCompleted} de ${devTotal} ${devTotal === 1 ? 'concluído' : 'concluídos'}`,
    },
    {
      key: 'fitness',
      title: 'Fitness',
      totalItems: fitTotal,
      completedItems: fitGoalDone,
      progressPercent: fitGoalTotal > 0 ? pct(fitGoalDone, fitGoalTotal) : fitTotal > 0 ? 100 : 0,
      pendingNoDateCount: fitPendingNoDate,
      summaryLine:
        fitTotal === 0
          ? 'Nenhum registro ainda'
          : `${fitTotal} ${fitTotal === 1 ? 'registro no ano' : 'registros no ano'}`,
    },
    {
      key: 'lazer',
      title: 'Lazer',
      totalItems: lazTotal,
      completedItems: lazCompleted,
      progressPercent: pct(lazCompleted, lazTrackable),
      pendingNoDateCount: lazPendingNoDate,
      summaryLine:
        lazTotal === 0
          ? 'Nenhum plano cadastrado'
          : lazTrackable > 0
            ? `${lazCompleted} de ${lazTrackable} confirmados ou feitos`
            : `${data.leisureIdeas.length} ${data.leisureIdeas.length === 1 ? 'ideia guardada' : 'ideias guardadas'}`,
    },
    {
      key: 'gestao',
      title: 'Gestão pessoal',
      totalItems: gesTotal,
      completedItems: gesPaidBills,
      progressPercent: pct(gesPaidBills, data.bills.length),
      pendingNoDateCount: gesPendingNoDate,
      summaryLine:
        gesTotal === 0
          ? 'Nenhum item cadastrado'
          : data.bills.length > 0
            ? `${gesPaidBills} de ${data.bills.length} ${data.bills.length === 1 ? 'conta paga' : 'contas pagas'}`
            : `${gesTotal} ${gesTotal === 1 ? 'item organizado' : 'itens organizados'}`,
    },
  ];
}

export function getUpcomingBills(data: YearData) {
  return data.bills
    .filter((b) => !b.paid)
    .map((bill) => ({bill, status: getBillDueStatus(bill.dueDay, bill.paid)}))
    .sort((a, b) => a.status.daysDiff - b.status.daysDiff)
    .slice(0, 4);
}

export function getUpcomingExams(data: YearData) {
  const entries: Array<{
    id: string;
    title: string;
    subtitle: string;
    date: string;
    days: number;
  }> = [];

  for (const exam of data.exams) {
    if (exam.date) {
      const d = daysUntilDate(exam.date);
      if (d !== null && d >= -1) {
        entries.push({
          id: `${exam.id}-date`,
          title: exam.type,
          subtitle: exam.location || 'Consulta ou exame',
          date: exam.date,
          days: d,
        });
      }
    }
    if (exam.nextReturnDate) {
      const d = daysUntilDate(exam.nextReturnDate);
      if (d !== null && d >= -1) {
        entries.push({
          id: `${exam.id}-return`,
          title: `Retorno: ${exam.type}`,
          subtitle: exam.location || 'Próximo retorno',
          date: exam.nextReturnDate,
          days: d,
        });
      }
    }
  }

  return entries.sort((a, b) => a.days - b.days).slice(0, 4);
}

export function getActiveLearning(data: YearData) {
  const readings = data.readings
    .filter((r) => r.status === 'lendo')
    .map((r) => ({
      id: r.id,
      kind: 'Leitura',
      title: r.book,
      subtitle: r.author || 'Em andamento',
    }));

  const courses = data.courses
    .filter((c) => c.status === 'em_andamento')
    .map((c) => ({
      id: c.id,
      kind: 'Curso',
      title: c.name,
      subtitle: c.area || 'Em andamento',
    }));

  return [...readings, ...courses].slice(0, 4);
}

export function getUpcomingLeisure(data: YearData) {
  const items: Array<{
    id: string;
    kind: string;
    title: string;
    subtitle: string;
    date: string;
    sortDays: number;
  }> = [];

  for (const trip of data.trips) {
    const d = trip.startDate ? daysUntilDate(trip.startDate) : null;
    if (d === null || d >= -1) {
      items.push({
        id: trip.id,
        kind: 'Viagem',
        title: trip.destination,
        subtitle: trip.period || (trip.booked ? 'Reserva feita' : 'Sem reserva ainda'),
        date: trip.startDate,
        sortDays: d === null ? 9999 : d,
      });
    }
  }

  for (const ev of data.leisureEvents) {
    if (ev.done) continue;
    const d = ev.date ? daysUntilDate(ev.date) : null;
    if (d === null || d >= -1) {
      items.push({
        id: ev.id,
        kind: 'Programa',
        title: ev.title,
        subtitle: ev.withWhom ? `Com ${ev.withWhom}` : 'Programa planejado',
        date: ev.date,
        sortDays: d === null ? 9999 : d,
      });
    }
  }

  return items.sort((a, b) => a.sortDays - b.sortDays).slice(0, 4);
}

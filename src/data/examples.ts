import {YearData} from '../types/planner';
import {generateId} from '../utils/format';

export function buildExampleYearData(year: number): YearData {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const todayDay = now.getDate();
  const currentMonth = now.getMonth() + 1;
  const nearDueDay = Math.min(28, todayDay + 3);
  const nextMonth = currentMonth === 12 ? 12 : currentMonth + 1;

  return {
    readings: [
      {
        id: generateId(),
        book: '[Exemplo] Essencialismo',
        author: 'Greg McKeown',
        plannedMonth: String(currentMonth),
        status: 'lendo',
        note: 'Leitura de exemplo para testar o controle de livros.',
        nextStep: {
          description: 'Ler capítulo 4 no fim de semana',
          date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay + 4))}`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        book: '[Exemplo] Hábitos Atômicos',
        author: 'James Clear',
        plannedMonth: '',
        status: 'quero_ler',
        note: 'Item de exemplo sem data para mostrar pendência visível.',
        nextStep: {
          description: 'Escolher mês de leitura',
          date: '',
        },
        isExample: true,
      },
    ],
    courses: [
      {
        id: generateId(),
        name: '[Exemplo] Organização de Projetos Pessoais',
        area: 'Produtividade',
        plannedStart: `${year}-${pad(currentMonth)}-01`,
        plannedEnd: `${year}-${pad(nextMonth)}-28`,
        hours: '12',
        status: 'em_andamento',
        certificate: true,
        nextStep: {
          description: 'Assistir módulo 2',
          date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay + 5))}`,
        },
        isExample: true,
      },
    ],
    sportGoals: [
      {
        id: generateId(),
        modality: '[Exemplo] Caminhada ao ar livre',
        weeklyFrequency: '3x por semana',
        measurableGoal: 'Completar 12 caminhadas no mês',
        achieved: false,
        nextStep: {
          description: 'Separar tênis para terça-feira',
          date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay + 2))}`,
        },
        isExample: true,
      },
    ],
    weights: [
      {
        id: generateId(),
        date: `${year}-01-10`,
        weightKg: 74.2,
        note: '[Exemplo] Registro inicial',
        nextStep: {description: '', date: ''},
        isExample: true,
      },
      {
        id: generateId(),
        date: `${year}-02-10`,
        weightKg: 73.6,
        note: '[Exemplo] Acompanhamento mensal',
        nextStep: {description: '', date: ''},
        isExample: true,
      },
      {
        id: generateId(),
        date: `${year}-03-10`,
        weightKg: 73.1,
        note: '[Exemplo] Registro recente',
        nextStep: {description: '', date: ''},
        isExample: true,
      },
    ],
    exams: [
      {
        id: generateId(),
        type: '[Exemplo] Check-up clínico anual',
        date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay + 6))}`,
        location: 'Clínica Central',
        resultNote: 'Aguardando realização',
        nextReturnDate: `${year}-${pad(nextMonth)}-20`,
        nextStep: {
          description: 'Confirmar horário na recepção',
          date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay + 3))}`,
        },
        isExample: true,
      },
    ],
    nutrition: [
      {
        id: generateId(),
        weeklyPlan: '[Exemplo] Preparar marmitas simples no domingo',
        items: [
          {id: generateId(), text: 'Frutas da estação', done: true},
          {id: generateId(), text: 'Legumes variados para a semana', done: false},
          {id: generateId(), text: 'Água sempre por perto na mesa', done: false},
        ],
        nextStep: {
          description: 'Fazer feira de sábado',
          date: '',
        },
        isExample: true,
      },
    ],
    trips: [
      {
        id: generateId(),
        destination: '[Exemplo] Serra da Mantiqueira',
        period: 'Feriado prolongado',
        startDate: `${year}-${pad(nextMonth)}-15`,
        budget: 1800,
        booked: false,
        checklist: [
          {id: generateId(), text: 'Pesquisar pousadas', done: true},
          {id: generateId(), text: 'Confirmar reserva', done: false},
          {id: generateId(), text: 'Revisar itens de frio', done: false},
        ],
        nextStep: {
          description: 'Fechar hospedagem',
          date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay + 7))}`,
        },
        isExample: true,
      },
    ],
    leisureEvents: [
      {
        id: generateId(),
        title: '[Exemplo] Teatro no centro',
        date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay + 8))}`,
        withWhom: 'Amigos',
        estimatedCost: 140,
        done: false,
        nextStep: {
          description: 'Comprar ingressos',
          date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay + 2))}`,
        },
        isExample: true,
      },
    ],
    leisureIdeas: [
      {
        id: generateId(),
        title: '[Exemplo] Piquenique no parque botânico',
        note: 'Escolher uma manhã ensolarada de outono.',
        season: 'Outono',
        nextStep: {
          description: 'Definir um sábado livre',
          date: '',
        },
        isExample: true,
      },
    ],
    bills: [
      {
        id: generateId(),
        name: '[Exemplo] Internet residencial',
        amount: 129.9,
        dueDay: nearDueDay,
        paid: false,
        recurring: true,
        nextStep: {
          description: 'Conferir fatura no app do banco',
          date: `${year}-${pad(currentMonth)}-${pad(nearDueDay)}`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        name: '[Exemplo] Condomínio',
        amount: 540,
        dueDay: 10,
        paid: true,
        recurring: true,
        nextStep: {description: '', date: ''},
        isExample: true,
      },
    ],
    investments: [
      {
        id: generateId(),
        where: '[Exemplo] Reserva de liquidez no banco',
        goal: 'Fundo de emergência',
        plannedContribution: 400,
        note: 'Apenas organização pessoal do destino do aporte.',
        nextStep: {
          description: 'Transferir aporte do mês',
          date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay + 5))}`,
        },
        isExample: true,
      },
    ],
    personalIdeas: [
      {
        id: generateId(),
        title: '[Exemplo] Digitalizar documentos importantes do ano',
        area: 'Gestão pessoal',
        nextStepDescription: 'Separar pastas físicas por categoria',
        reviewDate: '',
        note: 'Exemplo sem data de revisão para demonstrar pendência visível.',
        isExample: true,
      },
    ],
    monthlyReviews: {
      [String(currentMonth)]: {
        happened: '[Exemplo] Organizei os compromissos principais do mês e retomei o ritmo de leitura.',
        didNotHappen: '[Exemplo] Ainda não fechei a reserva da viagem de feriado.',
        nextSteps: {
          desenvolvimento: '[Exemplo] Avançar dois capítulos do livro atual',
          fitness: '[Exemplo] Manter as três caminhadas da semana',
          lazer: '[Exemplo] Confirmar a hospedagem da viagem',
          gestao: '[Exemplo] Revisar vencimentos antes do dia 10',
        },
      },
    },
  };
}

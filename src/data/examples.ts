import {YearData} from '../types/planner';
import {generateId} from '../utils/format';

export function buildExampleYearData(year: number): YearData {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const todayDay = now.getDate();
  const currentMonth = now.getMonth() + 1;
  const prevMonth = currentMonth === 1 ? 1 : currentMonth - 1;
  const nextMonth = currentMonth === 12 ? 12 : currentMonth + 1;

  const dayPlus = (days: number) => pad(Math.min(28, Math.max(1, todayDay + days)));
  const nearDueDay = Math.min(28, todayDay + 3);

  return {
    // 1. Desenvolvimento pessoal — Leituras do ano (2 exemplos)
    readings: [
      {
        id: generateId(),
        book: '[Exemplo] Essencialismo',
        author: 'Greg McKeown',
        plannedMonth: String(currentMonth),
        status: 'lendo',
        note: 'Leitura prática sobre foco e prioridades ao longo do ano.',
        nextStep: {
          description: 'Ler capítulos 4 e 5 no fim de semana',
          date: `${year}-${pad(currentMonth)}-${dayPlus(4)}`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        book: '[Exemplo] Hábitos Atômicos',
        author: 'James Clear',
        plannedMonth: '',
        status: 'quero_ler',
        note: 'Item sem mês definido para demonstrar pendência visível.',
        nextStep: {
          description: 'Escolher o mês para iniciar a leitura',
          date: '',
        },
        isExample: true,
      },
    ],

    // 2. Desenvolvimento pessoal — Cursos e estudos (2 exemplos)
    courses: [
      {
        id: generateId(),
        name: '[Exemplo] Organização de Projetos Pessoais',
        area: 'Produtividade',
        plannedStart: `${year}-${pad(currentMonth)}-02`,
        plannedEnd: `${year}-${pad(nextMonth)}-25`,
        hours: '12',
        status: 'em_andamento',
        certificate: true,
        nextStep: {
          description: 'Assistir ao módulo 2 e anotar resumo',
          date: `${year}-${pad(currentMonth)}-${dayPlus(5)}`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        name: '[Exemplo] Conversação em Inglês',
        area: 'Idiomas',
        plannedStart: `${year}-${pad(nextMonth)}-05`,
        plannedEnd: `${year}-11-30`,
        hours: '40',
        status: 'planejado',
        certificate: false,
        nextStep: {
          description: 'Definir dia fixo na semana para praticar',
          date: `${year}-${pad(currentMonth)}-${dayPlus(8)}`,
        },
        isExample: true,
      },
    ],

    // 3. Fitness — Metas de esporte (2 exemplos)
    sportGoals: [
      {
        id: generateId(),
        modality: '[Exemplo] Caminhada ao ar livre',
        weeklyFrequency: '3x por semana',
        measurableGoal: 'Completar 12 caminhadas de 40 minutos por mês',
        achieved: false,
        nextStep: {
          description: 'Separar tênis e garrafa para terça-feira',
          date: `${year}-${pad(currentMonth)}-${dayPlus(2)}`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        modality: '[Exemplo] Treino de força',
        weeklyFrequency: '2x por semana',
        measurableGoal: 'Manter constância por 16 semanas no semestre',
        achieved: false,
        nextStep: {
          description: 'Escolher horários fixos na agenda',
          date: '',
        },
        isExample: true,
      },
    ],

    // 4. Fitness — Peso (2 exemplos para exibir o gráfico de evolução)
    weights: [
      {
        id: generateId(),
        date: `${year}-${pad(prevMonth)}-08`,
        weightKg: 74.2,
        note: '[Exemplo] Registro inicial de acompanhamento',
        nextStep: {description: '', date: ''},
        isExample: true,
      },
      {
        id: generateId(),
        date: `${year}-${pad(currentMonth)}-${pad(Math.min(28, todayDay))}`,
        weightKg: 73.4,
        note: '[Exemplo] Medição mensal pela manhã',
        nextStep: {
          description: 'Registrar nova medição no próximo mês',
          date: `${year}-${pad(nextMonth)}-08`,
        },
        isExample: true,
      },
    ],

    // 5. Fitness — Exames e consultas (2 exemplos)
    exams: [
      {
        id: generateId(),
        type: '[Exemplo] Check-up clínico anual',
        date: `${year}-${pad(currentMonth)}-${dayPlus(6)}`,
        location: 'Clínica Central',
        resultNote: 'Aguardando realização da consulta',
        nextReturnDate: `${year}-${pad(nextMonth)}-20`,
        nextStep: {
          description: 'Confirmar horário e jejum com a clínica',
          date: `${year}-${pad(currentMonth)}-${dayPlus(3)}`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        type: '[Exemplo] Consulta odontológica de rotina',
        date: `${year}-${pad(nextMonth)}-12`,
        location: 'Consultório Bairro Sul',
        resultNote: 'Revisão preventiva semestral',
        nextReturnDate: '',
        nextStep: {
          description: 'Levar radiografia anterior',
          date: `${year}-${pad(nextMonth)}-10`,
        },
        isExample: true,
      },
    ],

    // 6. Fitness — Alimentação saudável (2 exemplos, sem dieta prescrita)
    nutrition: [
      {
        id: generateId(),
        weeklyPlan: '[Exemplo] Organizar marmitas simples no domingo',
        items: [
          {id: generateId(), text: 'Frutas da estação', done: true},
          {id: generateId(), text: 'Legumes variados para a semana', done: false},
          {id: generateId(), text: 'Grãos cozidos e porcionados', done: false},
        ],
        nextStep: {
          description: 'Passar na feira de sábado pela manhã',
          date: `${year}-${pad(currentMonth)}-${dayPlus(3)}`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        weeklyPlan: '[Exemplo] Deixar lanches práticos separados para a tarde',
        items: [
          {id: generateId(), text: 'Castanhas ou sementes', done: true},
          {id: generateId(), text: 'Iogurte natural', done: false},
          {id: generateId(), text: 'Garrafa de água na mesa de trabalho', done: true},
        ],
        nextStep: {
          description: 'Revisar lista de compras da semana',
          date: '',
        },
        isExample: true,
      },
    ],

    // 7. Lazer — Viagens (2 exemplos com checklist)
    trips: [
      {
        id: generateId(),
        destination: '[Exemplo] Serra da Mantiqueira',
        period: 'Feriado prolongado',
        startDate: `${year}-${pad(nextMonth)}-15`,
        budget: 1800,
        booked: true,
        checklist: [
          {id: generateId(), text: 'Confirmar hospedagem', done: true},
          {id: generateId(), text: 'Revisar casacos e itens de frio', done: false},
          {id: generateId(), text: 'Salvar mapa offline da estrada', done: false},
        ],
        nextStep: {
          description: 'Conferir horário de check-in na pousada',
          date: `${year}-${pad(nextMonth)}-10`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        destination: '[Exemplo] Litoral Norte',
        period: 'Semana de descanso no segundo semestre',
        startDate: '',
        budget: 2600,
        booked: false,
        checklist: [
          {id: generateId(), text: 'Pesquisar datas fora de alta temporada', done: false},
          {id: generateId(), text: 'Comparar opções de hospedagem', done: false},
        ],
        nextStep: {
          description: 'Definir melhor semana de folga',
          date: '',
        },
        isExample: true,
      },
    ],

    // 8. Lazer — Programas com antecedência (2 exemplos)
    leisureEvents: [
      {
        id: generateId(),
        title: '[Exemplo] Peça de teatro no centro',
        date: `${year}-${pad(currentMonth)}-${dayPlus(7)}`,
        withWhom: 'Amigos',
        estimatedCost: 140,
        done: false,
        nextStep: {
          description: 'Comprar ingressos antecipados',
          date: `${year}-${pad(currentMonth)}-${dayPlus(2)}`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        title: '[Exemplo] Almoço em família no interior',
        date: `${year}-${pad(nextMonth)}-06`,
        withWhom: 'Família',
        estimatedCost: 220,
        done: false,
        nextStep: {
          description: 'Confirmar presença e horário de saída',
          date: `${year}-${pad(nextMonth)}-02`,
        },
        isExample: true,
      },
    ],

    // 9. Lazer — Ideias de lazer guardadas (2 exemplos)
    leisureIdeas: [
      {
        id: generateId(),
        title: '[Exemplo] Piquenique no parque botânico',
        note: 'Escolher uma manhã ensolarada para descansar e ler ao ar livre.',
        season: 'Outono',
        nextStep: {
          description: 'Escolher um sábado livre',
          date: '',
        },
        isExample: true,
      },
      {
        id: generateId(),
        title: '[Exemplo] Visita a exposição de fotografia',
        note: 'Conferir a programação cultural gratuita do mês.',
        season: 'Qualquer época',
        nextStep: {
          description: 'Olhar calendário do centro cultural',
          date: `${year}-${pad(currentMonth)}-${dayPlus(9)}`,
        },
        isExample: true,
      },
    ],

    // 10. Gestão pessoal — Contas e vencimentos (2 exemplos)
    bills: [
      {
        id: generateId(),
        name: '[Exemplo] Internet residencial',
        amount: 129.9,
        dueDay: nearDueDay,
        paid: false,
        recurring: true,
        nextStep: {
          description: 'Conferir fatura e agendar pagamento',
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

    // 11. Gestão pessoal — Mapa de investimentos (2 exemplos, sem recomendação)
    investments: [
      {
        id: generateId(),
        where: '[Exemplo] Reserva de liquidez no banco principal',
        goal: 'Fundo de emergência',
        plannedContribution: 400,
        note: 'Apenas registro pessoal do destino mensal planejado.',
        nextStep: {
          description: 'Transferir aporte previsto do mês',
          date: `${year}-${pad(currentMonth)}-${dayPlus(5)}`,
        },
        isExample: true,
      },
      {
        id: generateId(),
        where: '[Exemplo] Conta separada para viagens do ano',
        goal: 'Viagens e descanso',
        plannedContribution: 250,
        note: 'Organização pessoal para custear passeios planejados.',
        nextStep: {
          description: 'Revisar saldo acumulado no fim do trimestre',
          date: '',
        },
        isExample: true,
      },
    ],

    // 12. Gestão pessoal — Novas ideias (2 exemplos)
    personalIdeas: [
      {
        id: generateId(),
        title: '[Exemplo] Digitalizar documentos importantes do ano',
        area: 'Gestão pessoal',
        nextStepDescription: 'Separar comprovantes e contratos em pasta única',
        reviewDate: '',
        note: 'Sem data de revisão definida para aparecer como pendência visível.',
        isExample: true,
      },
      {
        id: generateId(),
        title: '[Exemplo] Montar cantinho de leitura em casa',
        area: 'Desenvolvimento pessoal',
        nextStepDescription: 'Medir espaço perto da janela e escolher luminária',
        reviewDate: `${year}-${pad(nextMonth)}-18`,
        note: 'Ideia simples para facilitar o hábito de leitura.',
        isExample: true,
      },
    ],

    // 13. Revisão do mês (2 meses de exemplo: atual e anterior)
    monthlyReviews: {
      [String(currentMonth)]: {
        happened:
          '[Exemplo] Organizei as contas fixas do mês, retomei a leitura atual e deixei a próxima viagem encaminhada.',
        didNotHappen:
          '[Exemplo] Ainda não defini os horários fixos do segundo treino semanal.',
        nextSteps: {
          desenvolvimento: '[Exemplo] Concluir os capítulos 4 e 5 do livro atual',
          fitness: '[Exemplo] Manter as três caminhadas semanais',
          lazer: '[Exemplo] Comprar os ingressos do teatro com antecedência',
          gestao: '[Exemplo] Conferir os vencimentos antes do dia 10',
        },
      },
      ...(prevMonth !== currentMonth
        ? {
            [String(prevMonth)]: {
              happened:
                '[Exemplo] Defini as prioridades do ano nas quatro áreas e fiz o primeiro registro de peso.',
              didNotHappen:
                '[Exemplo] Ficou pendente agendar a consulta odontológica de rotina.',
              nextSteps: {
                desenvolvimento: '[Exemplo] Iniciar o curso de organização pessoal',
                fitness: '[Exemplo] Agendar o check-up anual',
                lazer: '[Exemplo] Fechar hospedagem do feriado prolongado',
                gestao: '[Exemplo] Separar o aporte mensal da reserva',
              },
            },
          }
        : {}),
    },
  };
}

import {
  BookOpen,
  CalendarDays,
  CircleAlert,
  ClipboardCheck,
  Clock3,
  LayoutDashboard,
  UserPlus,
  UserRoundCheck,
  Users,
} from "lucide-react";

export const profiles = {
  diretor: {
    title: "Diretor",
    actions: [
      { label: "Panorama acadêmico", icon: LayoutDashboard, to: "/dashboard-academica" },
      { label: "Eventos", icon: CalendarDays, to: "/eventos" },
      { label: "Usuários", icon: Users, to: "/usuarios" },
    ],
    listTitle: "Acompanhamento da escola",
    chartTitle: "Eventos realizados por mês",
    chartCaption: "Eventos concluídos em cada mês",
    chartUnit: "eventos",
  },
  secretaria: {
    title: "Secretaria",
    actions: [
      { label: "Cadastrar aluno", icon: UserPlus, to: "/alunos" },
      { label: "Criar turma", icon: Users, to: "/turmas" },
      { label: "Organizar aulas", icon: CalendarDays, to: "/cronograma" },
    ],
    listTitle: "Pendências para resolver",
    allocationTitle: "Aulas não agendadas",
  },
  instrutor: {
    title: "Instrutor",
    actions: [
      { label: "Fazer chamada", icon: UserRoundCheck, action: "startAttendance" },
      { label: "Minha agenda", icon: CalendarDays, to: "/minha-agenda" },
    ],
    listTitle: "Sua agenda de hoje",
    chartTitle: "Carga horária desta semana",
    chartCaption: "Horas de aula previstas por dia",
    chartUnit: "h de aula",
  },
};

const queueLabels = {
  attendancePending: "Chamadas pendentes",
  eventsCompleted: "Eventos concluídos",
  attendanceRisk: "Alunos em risco de frequência",
  studentAwaitingPlacement: "Alunos aguardando enturmação",
  scheduleConflict: "Conflitos no cronograma",
};

const queueIcons = {
  attendancePending: ClipboardCheck,
  eventsCompleted: CalendarDays,
  attendanceRisk: CircleAlert,
  studentAwaitingPlacement: Users,
  scheduleConflict: BookOpen,
};

const queueRoutes = {
  attendancePending: "/gestao-aulas",
  eventsCompleted: "/eventos",
  attendanceRisk: "/dashboard-academica",
  studentAwaitingPlacement: "/alunos",
  scheduleConflict: "/cronograma",
};

export const attendanceStatusLabels = {
  inProgress: "Em andamento",
  notStarted: "Não iniciada",
  attendancePending: "Chamada pendente",
  realized: "Realizada",
  completed: "Concluída",
};

const numberFormatter = new Intl.NumberFormat("pt-BR");

export function formatNumber(value) {
  return typeof value === "number" && Number.isFinite(value)
    ? numberFormatter.format(value)
    : "—";
}

export function formatDateTime(value, timeZone, options = {}) {
  if (!value || Number.isNaN(new Date(value).getTime())) return "Data não disponível";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    ...options,
  }).format(new Date(value));
}

export function formatPeriodDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "—";
}

export function getMetrics(role, indicators = {}) {
  if (role === "diretor") {
    return [
      { label: "Alunos ativos", value: indicators.activeStudents, detail: "Matrículas vigentes" },
      { label: "Turmas ativas", value: indicators.activeClasses, detail: "Em andamento" },
      { label: "Próximos eventos", value: indicators.upcomingEventsNext30Days, detail: "Nos próximos 30 dias" },
      { label: "Alunos com faltas recorrentes", value: indicators.studentsWithRecurringAbsences, detail: "Precisam de acompanhamento" },
    ];
  }
  if (role === "secretaria") {
    return [
      { label: "Matrículas ativas", value: indicators.activeEnrollments, detail: "Matrículas vigentes" },
      { label: "Turmas em andamento", value: indicators.classesInProgress, detail: "Em andamento" },
      { label: "Aulas nesta semana", value: indicators.lessonsScheduledThisWeek, detail: "Aulas programadas" },
      { label: "Alunos aguardando turma", value: indicators.studentsAwaitingPlacement, detail: "Sem turma vinculada" },
    ];
  }
  const weeklyLessons = indicators.lessonsScheduledThisWeek || {};
  return [
    {
      label: "Aulas nesta semana",
      value: weeklyLessons.total,
      detail: `${formatNumber(weeklyLessons.lessonsMarkedRealized)} realizadas · ${formatNumber(weeklyLessons.attendancePending)} chamadas pendentes`,
    },
    { label: "Aulas hoje", value: indicators.lessonsToday, detail: "Na sua agenda de hoje" },
    { label: "Turmas ativas", value: indicators.activeClasses, detail: "Em atividade" },
    { label: "Alunos nas suas turmas", value: indicators.studentsInClasses, detail: "Matriculados" },
  ];
}

export function getQueueItems(entries = []) {
  return entries.map((entry, index) => {
    const Icon = queueIcons[entry.type] || CircleAlert;
    const relatedIds = Array.isArray(entry.relatedIds) ? entry.relatedIds : [];
    return {
      key: `${entry.type}-${index}`,
      icon: Icon,
      title: queueLabels[entry.type] || entry.type,
      count: entry.count,
      description: relatedIds.length ? `IDs relacionados: ${relatedIds.join(", ")}` : "Sem IDs relacionados",
      action: "Ver detalhes",
      to: queueRoutes[entry.type] || "/gestao-aulas",
    };
  });
}

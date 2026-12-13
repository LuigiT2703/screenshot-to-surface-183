// Dados e regras do protótipo PetZap. Tudo é fictício e fica só em memória.

export const statuses = [
  "Agendado",
  "Confirmado",
  "Em atendimento",
  "Pronto",
  "Concluído",
  "Cancelado",
  "Faltou",
] as const;
export type Status = (typeof statuses)[number];

export type Pet = {
  id: number;
  name: string;
  female: boolean;
  breed: string;
  size: string;
  owner: string;
  notes: string;
  lastVisit: number;
};

export type Appointment = {
  id: number;
  petId: number;
  time: string;
  date: string;
  service: string;
  status: Status;
  bot: boolean;
};

export type DayHours = { open: boolean; start: string; end: string };

/** "Hoje" da demonstração: uma segunda-feira, para a agenda abrir cheia. */
export const demoDate = "2026-12-14";

export const weekdayNames = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];
export const weekdayShort = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];

/** Seg–sex 9h–18h, sáb 9h–14h, domingo fechado. Índice 0 = domingo. */
export const defaultHours: DayHours[] = [
  { open: false, start: "09:00", end: "14:00" },
  { open: true, start: "09:00", end: "18:00" },
  { open: true, start: "09:00", end: "18:00" },
  { open: true, start: "09:00", end: "18:00" },
  { open: true, start: "09:00", end: "18:00" },
  { open: true, start: "09:00", end: "18:00" },
  { open: true, start: "09:00", end: "14:00" },
];

const petSeed: [string, boolean][] = [
  ["Mel", true],
  ["Thor", false],
  ["Luna", true],
  ["Bob", false],
  ["Pipoca", true],
  ["Nina", true],
  ["Max", false],
  ["Amora", true],
  ["Billy", false],
  ["Belinha", true],
  ["Simba", false],
  ["Jade", true],
  ["Fred", false],
  ["Cacau", true],
  ["Chico", false],
  ["Dora", true],
  ["Bento", false],
  ["Paçoca", true],
  ["Luke", false],
  ["Lola", true],
];
const owners = [
  "Ana Paula",
  "Carlos Eduardo",
  "Mariana Silva",
  "João Pedro",
  "Beatriz Costa",
  "Fernanda Lima",
  "Rafael Santos",
  "Camila Oliveira",
  "Lucas Souza",
  "Juliana Alves",
  "Pedro Henrique",
  "Patrícia Rocha",
  "Bruno Martins",
  "Gabriela Melo",
  "Renata Dias",
];
const breeds = ["Shih-tzu", "Golden retriever", "Spitz alemão", "SRD", "Poodle"];
const sizes = ["P", "G", "P", "M", "M"];
const notes = [
  "Tem medo de secador. Usar na temperatura baixa.",
  "Gosta de carinho e precisa de cuidado nas orelhas.",
  "Pele sensível: usar só o shampoo hipoalergênico.",
  "Fica agitado no começo. Dar um tempinho pra ele se acostumar.",
];

export const pets: Pet[] = petSeed.map(([name, female], i) => ({
  id: i + 1,
  name,
  female,
  breed: breeds[i % 5] ?? "SRD",
  size: sizes[i % 5] ?? "M",
  owner: owners[i % 15] ?? "Ana Paula",
  notes: notes[i % 4] ?? notes[0]!,
  lastVisit: i % 4 === 0 ? 32 : 7 + i,
}));

export const services = ["Banho", "Banho e Tosa", "Tosa Higiênica", "Hidratação"];
export const sizeLabels = ["P", "M", "G", "GG"];
export const initialPrices = [
  [45, 60, 80, 100],
  [75, 95, 120, 150],
  [25, 35, 45, 55],
  [30, 40, 50, 65],
];

/* ---------- datas (sempre "AAAA-MM-DD", calculadas em UTC pra não sofrer com fuso) ---------- */

function toUtc(date: string) {
  return new Date(`${date}T12:00:00Z`);
}
export function addDays(date: string, amount: number) {
  const d = toUtc(date);
  d.setUTCDate(d.getUTCDate() + amount);
  return d.toISOString().slice(0, 10);
}
export function dayOfWeek(date: string) {
  return toUtc(date).getUTCDay();
}
/** Os 7 dias (domingo a sábado) da semana que contém a data. */
export function weekDays(date: string) {
  const start = addDays(date, -dayOfWeek(date));
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}
export function formatDate(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("pt-BR", { ...options, timeZone: "UTC" }).format(toUtc(date));
}
export function formatShortDate(date: string) {
  return date.split("-").reverse().slice(0, 2).join("/");
}

/* ---------- agenda ---------- */

function toMinutes(time: string) {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return h * 60 + m;
}
function toTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Horários de 30 em 30 minutos dentro do expediente do dia. */
export function daySlots(date: string, hours: DayHours[] = defaultHours) {
  const day = hours[dayOfWeek(date)];
  if (!day?.open) return [];
  const slots: string[] = [];
  for (let t = toMinutes(day.start); t + 30 <= toMinutes(day.end); t += 30) slots.push(toTime(t));
  return slots;
}

/** Horários livres: dentro do expediente e sem outro pet marcado (cancelado e falta liberam). */
export function availableTimes(
  appointments: Appointment[],
  date: string,
  hours: DayHours[] = defaultHours,
) {
  return daySlots(date, hours).filter(
    (time) =>
      !appointments.some(
        (a) =>
          a.date === date && a.time === time && a.status !== "Cancelado" && a.status !== "Faltou",
      ),
  );
}

export function readyMessage(pet: Pick<Pet, "name" | "female">) {
  return `Mensagem enviada pro tutor: ${pet.name} já está prontinh${pet.female ? "a" : "o"}!`;
}

export function isOverdue(lastVisit: number, interval: number) {
  return lastVisit > interval;
}

const today: Omit<Appointment, "id" | "date">[] = [
  { time: "09:00", petId: 4, service: "Banho", status: "Concluído", bot: true },
  { time: "09:30", petId: 6, service: "Banho e Tosa", status: "Concluído", bot: false },
  { time: "10:00", petId: 2, service: "Banho e Tosa", status: "Pronto", bot: true },
  { time: "10:30", petId: 3, service: "Hidratação", status: "Em atendimento", bot: false },
  { time: "11:00", petId: 7, service: "Tosa Higiênica", status: "Confirmado", bot: true },
  { time: "13:00", petId: 8, service: "Banho", status: "Confirmado", bot: true },
  { time: "14:00", petId: 9, service: "Banho e Tosa", status: "Agendado", bot: false },
  { time: "15:00", petId: 11, service: "Banho", status: "Agendado", bot: true },
  { time: "16:00", petId: 12, service: "Hidratação", status: "Confirmado", bot: true },
];
const weekdayTimes = ["09:00", "10:00", "11:00", "13:30", "14:30", "16:00", "17:00"];
const saturdayTimes = ["09:00", "10:00", "11:00", "12:00", "13:00"];

export function initialAppointments(): Appointment[] {
  const list: Omit<Appointment, "id">[] = today.map((a) => ({ ...a, date: demoDate }));
  let pet = 13;
  for (let day = 1; day <= 5; day++) {
    const date = addDays(demoDate, day);
    const times = day === 5 ? saturdayTimes : weekdayTimes.slice(0, 7 - (day % 3));
    times.forEach((time, i) => {
      list.push({
        date,
        time,
        petId: pet,
        service: services[(day + i) % 4] ?? "Banho",
        status: day === 1 || i % 2 === 0 ? "Confirmado" : "Agendado",
        bot: (day + i) % 3 !== 0,
      });
      pet = (pet % 20) + 1;
    });
  }
  // Combinados nas conversas: Pipoca amanhã às 9h e Mel no sábado às 10h.
  const fix = (date: string, time: string, petId: number, service: string) => {
    const a = list.find((x) => x.date === date && x.time === time);
    if (a) Object.assign(a, { petId, service, status: "Confirmado", bot: true });
  };
  fix(addDays(demoDate, 1), "09:00", 5, "Banho");
  fix(addDays(demoDate, 5), "10:00", 1, "Banho");
  return list.map((a, i) => ({ ...a, id: i + 1 }));
}

export const conversations = [
  {
    id: 1,
    owner: "Mariana Silva",
    pet: "Luna",
    time: "10:42",
    needs: true,
    preview: "Queria falar com alguém sobre o último banho.",
    messages: [
      {
        who: "tutor",
        text: "Oi, a Luna voltou do último banho com a orelhinha vermelha. Queria entender o que aconteceu.",
      },
      {
        who: "bot",
        text: "Sinto muito por isso, Mariana. Vou chamar a pessoa responsável para cuidar desse assunto com você.",
      },
      { who: "bot", text: "Conversa encaminhada para o dono do banho e tosa." },
    ],
  },
  {
    id: 2,
    owner: "Ana Paula",
    pet: "Mel",
    time: "10:35",
    needs: false,
    preview: "Perfeito! Sábado às 10h. Obrigada!",
    messages: [
      { who: "tutor", text: "Oi! Quanto custa o banho para um pet de porte médio?" },
      {
        who: "bot",
        text: "Olá! O banho para porte médio custa R$ 60. Temos sábado às 10h ou às 14h. Qual fica melhor para você?",
      },
      { who: "tutor", text: "Pode ser sábado às 10h, para a Mel." },
      {
        who: "bot",
        text: "Combinado! Banho da Mel confirmado para sábado às 10h. Vamos te lembrar 24h antes. Até lá!",
      },
      { who: "tutor", text: "Perfeito! Sábado às 10h. Obrigada!" },
    ],
  },
  {
    id: 3,
    owner: "Carlos Eduardo",
    pet: "Thor",
    time: "09:58",
    needs: false,
    preview: "O Thor já está pronto para buscar!",
    messages: [
      { who: "tutor", text: "Bom dia! O Thor já terminou?" },
      { who: "bot", text: "O Thor já está prontinho! Pode vir buscar." },
    ],
  },
  {
    id: 4,
    owner: "Beatriz Costa",
    pet: "Pipoca",
    time: "09:20",
    needs: false,
    preview: "Banho da Pipoca confirmado para amanhã.",
    messages: [
      { who: "bot", text: "Oi, Beatriz! Passando para lembrar do banho da Pipoca amanhã às 09h." },
      { who: "tutor", text: "Confirmado! Estaremos aí." },
    ],
  },
  {
    id: 5,
    owner: "Fernanda Lima",
    pet: "Nina",
    time: "Ontem",
    needs: false,
    preview: "Obrigada pelo cuidado com a Nina!",
    messages: [
      { who: "tutor", text: "Obrigada pelo cuidado com a Nina!" },
      { who: "bot", text: "Foi um prazer! Em 20 dias te chamamos para o próximo banho." },
    ],
  },
];

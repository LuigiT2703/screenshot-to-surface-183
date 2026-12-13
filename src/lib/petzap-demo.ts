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
export const demoDate = "2026-12-13";
const names = [
  "Mel",
  "Thor",
  "Luna",
  "Bob",
  "Pipoca",
  "Nina",
  "Max",
  "Amora",
  "Billy",
  "Belinha",
  "Simba",
  "Jade",
  "Fred",
  "Cacau",
  "Chico",
  "Dora",
  "Bento",
  "Paçoca",
  "Luke",
  "Lola",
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
export const pets: Pet[] = names.map((name, i) => ({
  id: i + 1,
  name,
  breed: breeds[i % 5] ?? "SRD",
  size: ["P", "G", "P", "M", "M"][i % 5] ?? "M",
  owner: owners[i % 15] ?? "Ana Paula",
  notes:
    i % 3 === 0
      ? "Tem medo de secador. Usar na temperatura baixa."
      : "Gosta de carinho e precisa de cuidado nas orelhas.",
  lastVisit: i % 4 === 0 ? 32 : 7 + i,
}));
export const services = ["Banho", "Banho e Tosa", "Tosa Higiênica", "Hidratação"];
export const initialPrices = [
  [45, 60, 80, 100],
  [75, 95, 120, 150],
  [25, 35, 45, 55],
  [30, 40, 50, 65],
];
export function initialAppointments(): Appointment[] {
  return Array.from({ length: 42 }, (_, i) => ({
    id: i + 1,
    petId: (i % 20) + 1,
    time:
      ["08:00", "09:00", "09:30", "10:00", "10:30", "11:00", "13:00", "14:00", "15:00", "16:00"][
        i % 10
      ] ?? "09:00",
    date: `2026-12-${String(13 + Math.floor(i / 10)).padStart(2, "0")}`,
    service: services[i % 4] ?? "Banho",
    status:
      (
        [
          "Concluído",
          "Em atendimento",
          "Confirmado",
          "Agendado",
          "Confirmado",
          "Agendado",
          "Agendado",
          "Confirmado",
          "Agendado",
          "Agendado",
        ] as Status[]
      )[i % 10] ?? "Agendado",
    bot: i % 3 !== 0,
  }));
}
export function availableTimes(appointments: Appointment[], date: string) {
  return [
    "08:00",
    "08:30",
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
  ].filter(
    (time) =>
      !appointments.some(
        (a) =>
          a.date === date && a.time === time && a.status !== "Cancelado" && a.status !== "Faltou",
      ),
  );
}
export function readyMessage(name: string) {
  return `Mensagem enviada pro tutor: ${["Mel", "Luna", "Pipoca", "Nina", "Amora", "Belinha", "Jade", "Cacau", "Dora", "Paçoca", "Lola"].includes(name) ? "A" : "O"} ${name} já está prontinh${["Mel", "Luna", "Pipoca", "Nina", "Amora", "Belinha", "Jade", "Cacau", "Dora", "Paçoca", "Lola"].includes(name) ? "a" : "o"}!`;
}
export function isOverdue(lastVisit: number, interval: number) {
  return lastVisit > interval;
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

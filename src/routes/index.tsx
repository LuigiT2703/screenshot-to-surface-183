import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import {
  ArrowRight,
  BellRing,
  Bot,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Lightbulb,
  PawPrint,
  Plus,
  Scissors,
  Sparkles,
  UserX,
  type LucideIcon,
} from "lucide-react";
import {
  AppShell,
  BotCard,
  Modal,
  NeedYou,
  PageHeading,
  PetAvatar,
  StatusBadge,
  useDemo,
} from "../components/petzap";
import {
  addDays,
  availableTimes,
  dayOfWeek,
  defaultHours,
  demoDate,
  formatDate,
  formatShortDate,
  pets,
  readyMessage,
  services,
  sizeLabels,
  statuses,
  weekDays,
  weekdayNames,
  weekdayShort,
  type Appointment,
  type DayHours,
  type Status,
} from "../lib/petzap-demo";

const filters = ["Todos", ...statuses] as const;
type Filter = (typeof filters)[number];

const statusIcons: Record<Status, LucideIcon> = {
  Agendado: CalendarClock,
  Confirmado: CircleCheck,
  "Em atendimento": Scissors,
  Pronto: Sparkles,
  Concluído: CheckCheck,
  Cancelado: CircleX,
  Faltou: UserX,
};
// Ordem dos botões no painel: o fluxo do dia primeiro, "Pronto" em destaque, problemas no fim.
const statusOrder: Status[] = [
  "Agendado",
  "Confirmado",
  "Em atendimento",
  "Concluído",
  "Pronto",
  "Cancelado",
  "Faltou",
];

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    view: z.string().optional(),
    date: z.string().optional(),
    filter: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Agenda | PetZap" },
      {
        name: "description",
        content: "Seu dia de banho e tosa, organizado com carinho. Protótipo PetZap.",
      },
      { property: "og:title", content: "Agenda | PetZap" },
      { property: "og:description", content: "Agenda e assistente para seu banho e tosa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Agenda,
});

const byTime = (a: Appointment, b: Appointment) =>
  a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Agenda() {
  const { appointments, setAppointments, changeStatus, setNotification } = useDemo();
  const hours = defaultHours;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(search.date ?? "") ? search.date! : demoDate;
  const week = search.view === "semana";
  const filter: Filter = filters.includes(search.filter as Filter)
    ? (search.filter as Filter)
    : "Todos";
  const [selected, setSelected] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  const setSearch = (patch: { view?: string; date?: string; filter?: string }) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }) });
  const days = weekDays(date);
  const matches = (a: Appointment) => filter === "Todos" || a.status === filter;
  const active = (a: Appointment) => a.status !== "Cancelado" && a.status !== "Faltou";
  const dayAppointments = appointments.filter((a) => a.date === date).sort(byTime);
  const scope = week
    ? appointments.filter((a) => days.includes(a.date)).sort(byTime)
    : dayAppointments;
  const shown = dayAppointments.filter(matches);
  const reminders = appointments.filter((a) => a.date === addDays(date, 1) && active(a)).length;
  const detail = appointments.find((a) => a.id === selected);
  const detailPet = pets.find((p) => p.id === detail?.petId);
  const isToday = date === demoDate;

  const title = week
    ? `${formatDate(days[0]!, { day: "numeric" })} a ${formatDate(days[6]!, { day: "numeric", month: "long" })}`
    : `${isToday ? "Hoje, " : ""}${formatDate(date, { day: "numeric", month: "long" })}`;
  const subtitle = week ? "Semana" : weekdayNames[dayOfWeek(date)];

  function updateStatus(a: Appointment, status: Status) {
    const pet = pets.find((p) => p.id === a.petId);
    if (!pet || a.status === status) return;
    changeStatus(a.id, status);
    setNotification(
      status === "Pronto" ? readyMessage(pet) : `Status de ${pet.name} atualizado: ${status}.`,
    );
  }

  return (
    <AppShell>
      <PageHeading
        eyebrow="UM DIA MAIS LEVE COMEÇA AQUI"
        title="Sua agenda, sem correria."
        description="Tudo organizado para você cuidar do que importa."
        action={
          <button className="button-primary heading-action" onClick={() => setAdding(true)}>
            <Plus size={19} /> Novo agendamento
          </button>
        }
      />
      <div className="need-you-mobile">
        <NeedYou />
      </div>
      <div className="summary-card">
        <div className="summary-intro">
          <span className="summary-icon">
            <PawPrint size={26} />
          </span>
          <div>
            <strong>Vai ser um bom dia!</strong>
            <span>O cuidado já tem hora marcada.</span>
          </div>
        </div>
        <div className="summary-stat">
          <span>
            <CalendarDays size={16} /> {isToday ? "Na agenda hoje" : "Na agenda do dia"}
          </span>
          <strong>
            {dayAppointments.filter(active).length} <small>pets</small>
          </strong>
        </div>
        <div className="summary-stat">
          <span>
            <Bot size={17} /> Agendados pelo bot
          </span>
          <strong>
            {dayAppointments.filter((a) => a.bot).length} <small>pelo WhatsApp</small>
          </strong>
        </div>
        <div className="summary-stat">
          <span>
            <BellRing size={16} /> Lembretes enviados
          </span>
          <strong>
            {reminders} <small>pra amanhã</small>
          </strong>
        </div>
        <span className="summary-doodle">
          <PawPrint size={72} />
        </span>
      </div>
      <div className="agenda-layout">
        <section className="agenda-section">
          <div className="agenda-toolbar">
            <div>
              <h2>{title}</h2>
              <span className="weekday">
                <span className="weekday-name">{subtitle}</span>
                <i aria-hidden="true" />
                <span>{plural(scope.filter(active).length, "agendamento", "agendamentos")}</span>
              </span>
            </div>
            <div className="calendar-controls">
              <div className="segmented" role="group" aria-label="Visualização">
                <button
                  className={!week ? "selected" : ""}
                  aria-pressed={!week}
                  onClick={() => setSearch({ view: "dia" })}
                >
                  Dia
                </button>
                <button
                  className={week ? "selected" : ""}
                  aria-pressed={week}
                  onClick={() => setSearch({ view: "semana" })}
                >
                  Semana
                </button>
              </div>
              <div className="date-arrows">
                <button
                  aria-label={week ? "Semana anterior" : "Dia anterior"}
                  onClick={() => setSearch({ date: addDays(date, week ? -7 : -1) })}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  aria-label={week ? "Próxima semana" : "Próximo dia"}
                  onClick={() => setSearch({ date: addDays(date, week ? 7 : 1) })}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
          <div className="week-strip">
            {days.map((d) => (
              <button
                key={d}
                className={`${d === date ? "selected" : ""} ${d === demoDate ? "today" : ""}`}
                aria-label={`${weekdayNames[dayOfWeek(d)]}, ${formatDate(d, { day: "numeric", month: "long" })}`}
                aria-pressed={d === date}
                onClick={() => setSearch({ date: d, view: "dia" })}
              >
                <span>{weekdayShort[dayOfWeek(d)]}</span>
                <strong>{Number(d.slice(8))}</strong>
                <i
                  className={
                    appointments.some((a) => a.date === d && active(a)) ? "has-appointments" : ""
                  }
                />
              </button>
            ))}
          </div>
          <div className="status-filter" role="group" aria-label="Filtrar por status">
            {filters.map((f) => {
              const count =
                f === "Todos" ? scope.length : scope.filter((a) => a.status === f).length;
              return (
                <button
                  key={f}
                  className={filter === f ? "active" : ""}
                  aria-pressed={filter === f}
                  onClick={() => setSearch({ filter: f })}
                >
                  {f} <span>{count}</span>
                </button>
              );
            })}
          </div>
          {week ? (
            <div className="week-agenda">
              {days.map((d) => {
                const list = appointments.filter((a) => a.date === d && matches(a)).sort(byTime);
                const open = hours[dayOfWeek(d)]?.open;
                return (
                  <section key={d}>
                    <h3>
                      <button
                        className="week-day-link"
                        onClick={() => setSearch({ date: d, view: "dia" })}
                      >
                        {weekdayNames[dayOfWeek(d)]?.replace("-feira", "")}, {formatShortDate(d)}
                      </button>
                      <span>{open ? plural(list.length, "pet", "pets") : "Fechado"}</span>
                    </h3>
                    {list.length ? (
                      list.map((a) => (
                        <div className="timeline-row" key={a.id}>
                          <time>{a.time}</time>
                          <AppointmentCard appointment={a} onOpen={() => setSelected(a.id)} />
                        </div>
                      ))
                    ) : (
                      <p className="empty-inline">
                        {open
                          ? "Um respiro na agenda. Que tal marcar um banho?"
                          : "Loja fechada neste dia."}
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="timeline">
              {shown.map((a, i) => (
                <div className="timeline-row" key={a.id}>
                  <div className="timeline-time">
                    <time>{a.time}</time>
                    <span className={a.status === "Em atendimento" ? "current-dot" : ""} />
                    {i !== shown.length - 1 && <i />}
                  </div>
                  <AppointmentCard appointment={a} onOpen={() => setSelected(a.id)} />
                </div>
              ))}
              {shown.length === 0 && (
                <div className="empty-state">
                  <CalendarDays size={30} />
                  {!hours[dayOfWeek(date)]?.open && dayAppointments.length === 0 ? (
                    <>
                      <h3>Loja fechada neste dia</h3>
                      <p>Escolha outro dia na semana acima.</p>
                    </>
                  ) : (
                    <>
                      <h3>Nenhum agendamento por aqui</h3>
                      <p>
                        {filter === "Todos"
                          ? "Escolha outro dia ou adicione um novo cuidado."
                          : `Nenhum pet com status "${filter}" neste dia.`}
                      </p>
                    </>
                  )}
                  <button className="button-primary" onClick={() => setAdding(true)}>
                    <Plus size={18} /> Agendar um pet
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="agenda-bottom">
            <Check size={15} />
            <span>Os agendamentos do bot aparecem aqui automaticamente.</span>
          </div>
        </section>
        <aside className="agenda-aside">
          <NeedYou />
          <BotCard />
          <div className="tip-card">
            <span className="tip-label">
              <Lightbulb size={15} /> DICA PETZAP
            </span>
            <h3>Um lembrete faz a diferença.</h3>
            <p>Um “oi” na hora certa ajuda seu cliente a manter o cuidado em dia.</p>
            <Link className="text-link" to="/clientes">
              Ver clientes sumidos <ArrowRight size={15} />
            </Link>
          </div>
          <div className="demo-note">
            <span>
              <PawPrint size={18} />
            </span>
            <p>
              Explore à vontade.
              <br />
              <strong>Todos os dados são fictícios.</strong>
            </p>
          </div>
        </aside>
      </div>
      {detail && detailPet && (
        <Modal title="Detalhes do agendamento" onClose={() => setSelected(null)}>
          <div className="detail-pet">
            <PetAvatar name={detailPet.name} index={detailPet.id} />
            <div>
              <h3>{detailPet.name}</h3>
              <p>
                {detailPet.breed} · Porte {detailPet.size}
              </p>
            </div>
            <StatusBadge status={detail.status} />
          </div>
          <div className="detail-grid">
            <div>
              <small>Tutor</small>
              <strong>{detailPet.owner}</strong>
            </div>
            <div>
              <small>Serviço</small>
              <strong>{detail.service}</strong>
            </div>
            <div>
              <small>Data e horário</small>
              <strong>
                {formatShortDate(detail.date)} · {detail.time}
              </strong>
            </div>
            <div>
              <small>Origem</small>
              <strong>{detail.bot ? "WhatsApp (bot)" : "Pelo painel"}</strong>
            </div>
          </div>
          <div className="pet-note">
            <strong>Um cuidado especial</strong>
            <p>{detailPet.notes}</p>
          </div>
          <h3 className="section-label">Atualizar status</h3>
          <div className="status-actions">
            {statusOrder.map((s) => {
              const Icon = statusIcons[s];
              return (
                <button
                  key={s}
                  className={`${detail.status === s ? "chosen" : ""} ${s === "Pronto" ? "status-ready" : ""}`}
                  aria-pressed={detail.status === s}
                  onClick={() => updateStatus(detail, s)}
                >
                  {detail.status === s ? <Check size={20} /> : <Icon size={20} />}
                  <span>
                    {s}
                    {s === "Pronto" && <small>Avisa o tutor no WhatsApp</small>}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="simulation-note">Envios de mensagens são simulados neste protótipo.</p>
        </Modal>
      )}
      {adding && (
        <Modal title="Novo agendamento" onClose={() => setAdding(false)}>
          <NewAppointmentForm
            initialDate={date}
            hours={hours}
            onSave={(a) => {
              const pet = pets.find((p) => p.id === a.petId);
              setAppointments((prev) => [
                ...prev,
                { ...a, id: Math.max(0, ...prev.map((x) => x.id)) + 1 },
              ]);
              setAdding(false);
              navigate({
                search: (prev) => ({ ...prev, date: a.date, view: "dia", filter: "Todos" }),
              });
              setNotification(
                `Agendamento criado: ${pet?.name}, ${a.service}, ${formatShortDate(a.date)} às ${a.time}.`,
              );
            }}
          />
        </Modal>
      )}
    </AppShell>
  );
}

function AppointmentCard({
  appointment: a,
  onOpen,
}: {
  appointment: Appointment;
  onOpen: () => void;
}) {
  const pet = pets.find((p) => p.id === a.petId);
  if (!pet) return null;
  return (
    <button
      className={`appointment-card ${a.status === "Em atendimento" ? "in-progress" : ""} ${a.status === "Cancelado" || a.status === "Faltou" ? "inactive" : ""}`}
      onClick={onOpen}
      aria-label={`${pet.name}, ${a.service} às ${a.time}, ${a.status}. Abrir detalhes`}
    >
      <PetAvatar name={pet.name} index={a.petId} />
      <div className="appointment-info">
        <div className="pet-name">
          <strong>{pet.name}</strong>{" "}
          <span>
            {pet.breed} · Porte {pet.size}
          </span>
        </div>
        <div className="service-name">
          <strong>{a.service}</strong>{" "}
          <span className="sep" aria-hidden="true">
            ·
          </span>{" "}
          <span>Tutor: {pet.owner}</span>
        </div>
      </div>
      <div className="appointment-meta">
        <StatusBadge status={a.status} />{" "}
        <span className="source-badge">
          {a.bot ? <Bot size={14} /> : <CalendarDays size={14} />}{" "}
          {a.bot ? "Pelo WhatsApp" : "Pelo painel"}
        </span>
      </div>
      <ChevronRight size={18} className="appointment-arrow" />
    </button>
  );
}

const owners = Array.from(new Set(pets.map((p) => p.owner))).sort((a, b) =>
  a.localeCompare(b, "pt-BR"),
);

function NewAppointmentForm({
  initialDate,
  hours,
  onSave,
}: {
  initialDate: string;
  hours: DayHours[];
  onSave: (a: Omit<Appointment, "id">) => void;
}) {
  const { appointments, prices } = useDemo();
  const [owner, setOwner] = useState(owners[0] ?? "");
  const ownerPets = pets.filter((p) => p.owner === owner);
  const [petId, setPetId] = useState(ownerPets[0]?.id ?? 1);
  const [service, setService] = useState(services[0] ?? "Banho");
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState("");
  const free = /^\d{4}-\d{2}-\d{2}$/.test(date) ? availableTimes(appointments, date, hours) : [];
  const chosenTime = free.includes(time) ? time : (free[0] ?? "");
  const pet = pets.find((p) => p.id === petId);
  const price =
    prices[services.indexOf(service)]?.[sizeLabels.indexOf(pet?.size ?? "M")] ?? undefined;
  const closed = !hours[dayOfWeek(date)]?.open;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!chosenTime) return;
    onSave({ petId, service, date, time: chosenTime, status: "Agendado", bot: false });
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Tutor
        <select
          value={owner}
          onChange={(e) => {
            setOwner(e.target.value);
            setPetId(pets.find((p) => p.owner === e.target.value)?.id ?? 1);
          }}
        >
          {owners.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label>
        Pet
        <select value={petId} onChange={(e) => setPetId(Number(e.target.value))}>
          {ownerPets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.breed}, porte {p.size})
            </option>
          ))}
        </select>
      </label>
      <label>
        Serviço
        <select value={service} onChange={(e) => setService(e.target.value)}>
          {services.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <div className="form-columns">
        <label>
          Data
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Horário
          <select
            required
            value={chosenTime}
            disabled={!free.length}
            onChange={(e) => setTime(e.target.value)}
          >
            {free.map((t) => (
              <option key={t}>{t}</option>
            ))}
            {!free.length && <option value="">Sem horários</option>}
          </select>
        </label>
      </div>
      {!free.length && (
        <p className="form-hint">
          {closed
            ? "A loja não abre neste dia. Escolha outra data."
            : "Todos os horários deste dia já estão ocupados."}
        </p>
      )}
      {price !== undefined && (
        <p className="form-price">
          Valor para porte {pet?.size}: <strong>R$ {price},00</strong>
        </p>
      )}
      <button className="button-primary" type="submit" disabled={!chosenTime}>
        <Plus size={18} /> Salvar agendamento
      </button>
      <p className="simulation-note">Salvo apenas nesta demonstração.</p>
    </form>
  );
}

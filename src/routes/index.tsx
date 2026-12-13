import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Bot,
  BellRing,
  ArrowRight,
  Clock3,
  PawPrint,
  Check,
  SlidersHorizontal,
  MessageCircle,
} from "lucide-react";
import {
  AppShell,
  PageHeading,
  useDemo,
  StatusBadge,
  PetAvatar,
  Modal,
  BotCard,
  NeedYou,
} from "../components/petzap";
import {
  pets,
  services,
  statuses,
  availableTimes,
  readyMessage,
  demoDate,
  type Appointment,
} from "../lib/petzap-demo";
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
function Agenda() {
  const { appointments, setAppointments, changeStatus, setNotification } = useDemo();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(search.date ?? "") ? search.date! : demoDate;
  const week = search.view === "semana";
  const filter = search.filter ?? "Todos";
  const [selected, setSelected] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [petId, setPetId] = useState(1);
  const [newDate, setNewDate] = useState(date);
  const [service, setService] = useState("Banho");
  const [time, setTime] = useState("");
  const dayAppointments = appointments
    .filter((a) => a.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
  const shown = dayAppointments.filter((a) => filter === "Todos" || a.status === filter);
  const detail = appointments.find((a) => a.id === selected);
  const detailPet = pets.find((p) => p.id === detail?.petId);
  const free = availableTimes(appointments, newDate);
  const dayLabel = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(date + "T12:00:00"));
  const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: "UTC" }).format(
    new Date(date + "T12:00:00"),
  );
  const move = (amount: number) => {
    const d = new Date(date + "T12:00:00");
    d.setUTCDate(d.getUTCDate() + amount);
    navigate({ search: (prev) => ({ ...prev, date: d.toISOString().slice(0, 10) }) });
  };
  function appointmentCard(a: Appointment) {
    const pet = pets.find((p) => p.id === a.petId);
    if (!pet) return null;
    return (
      <button
        className={`appointment-card ${a.status === "Em atendimento" ? "in-progress" : ""}`}
        key={a.id}
        onClick={() => setSelected(a.id)}
        aria-label={`Ver agendamento de ${pet.name} às ${a.time}`}
      >
        <PetAvatar name={pet.name} index={a.petId} />
        <div className="appointment-info">
          <div className="pet-name">
            {pet.name}
            <span>
              {pet.breed} · Porte {pet.size}
            </span>
          </div>
          <div className="service-name">
            {a.service}
            <span>com {pet.owner}</span>
          </div>
        </div>
        <div className="appointment-meta">
          <StatusBadge status={a.status} />
          <span className="source-badge">
            {a.bot ? <Bot size={13} /> : <CalendarDays size={13} />}{" "}
            {a.bot ? "WhatsApp (bot)" : "Pelo painel"}
          </span>
        </div>
        <ChevronRight size={17} className="appointment-arrow" />
      </button>
    );
  }
  return (
    <AppShell>
      <PageHeading
        eyebrow="UM DIA MAIS LEVE COMEÇA AQUI"
        title="Sua agenda, sem correria."
        description="Tudo organizado para você cuidar do que importa."
        action={
          <button
            className="button-primary heading-action"
            onClick={() => {
              setNewDate(date);
              setAdding(true);
            }}
          >
            <Plus size={19} /> Novo agendamento
          </button>
        }
      />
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
            <CalendarDays size={16} /> Na agenda hoje
          </span>
          <strong>
            {dayAppointments.length}
            <small> pets</small>
          </strong>
        </div>
        <div className="summary-stat">
          <span>
            <Bot size={17} /> Agendados pelo bot
          </span>
          <strong>
            {dayAppointments.filter((a) => a.bot).length}
            <small> agendamentos</small>
          </strong>
        </div>
        <div className="summary-stat">
          <span>
            <BellRing size={16} /> Lembretes enviados
          </span>
          <strong>
            {dayAppointments.length}
            <small> tutores avisados</small>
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
              <h2>
                {date === demoDate ? "Hoje, " : ""}
                {dayLabel}
              </h2>
              <span className="weekday">
                {weekday} <i /> {dayAppointments.length} agendamentos
              </span>
            </div>
            <div className="calendar-controls">
              <div className="segmented">
                <button
                  className={!week ? "selected" : ""}
                  onClick={() => navigate({ search: (prev) => ({ ...prev, view: "dia" }) })}
                >
                  Dia
                </button>
                <button
                  className={week ? "selected" : ""}
                  onClick={() => navigate({ search: (prev) => ({ ...prev, view: "semana" }) })}
                >
                  Semana
                </button>
              </div>
              <div className="date-arrows">
                <button aria-label="Dia anterior" onClick={() => move(-1)}>
                  <ChevronLeft size={18} />
                </button>
                <button aria-label="Próximo dia" onClick={() => move(1)}>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
          <div className="week-strip">
            {Array.from({ length: 7 }, (_, i) => {
              const d = `2026-12-${13 + i}`;
              return (
                <button
                  key={d}
                  className={d === date ? "selected" : ""}
                  onClick={() => navigate({ search: (prev) => ({ ...prev, date: d }) })}
                >
                  <span>{["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"][i]}</span>
                  <strong>{13 + i}</strong>
                  <i className={appointments.some((a) => a.date === d) ? "has-appointments" : ""} />
                </button>
              );
            })}
          </div>
          <div className="agenda-filter">
            <div>
              <span className="live-dot" /> Seu dia está em movimento
            </div>
            <label>
              <SlidersHorizontal size={14} />
              <select
                aria-label="Filtrar status"
                value={filter}
                onChange={(e) =>
                  navigate({ search: (prev) => ({ ...prev, filter: e.target.value }) })
                }
              >
                <option>Todos</option>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          {week ? (
            <div className="week-agenda">
              {Array.from({ length: 7 }, (_, i) => {
                const d = `2026-12-${13 + i}`;
                const list = appointments.filter(
                  (a) => a.date === d && (filter === "Todos" || a.status === filter),
                );
                return (
                  <section key={d}>
                    <h3>
                      {["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][i]},{" "}
                      {13 + i} dez <span>{list.length} pets</span>
                    </h3>
                    {list.length ? (
                      list.map((a) => (
                        <div className="timeline-row" key={a.id}>
                          <time>{a.time}</time>
                          {appointmentCard(a)}
                        </div>
                      ))
                    ) : (
                      <p className="empty-inline">Um respiro na agenda. Que tal marcar um banho?</p>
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
                  {appointmentCard(a)}
                </div>
              ))}
              {shown.length === 0 && (
                <div className="empty-state">
                  <CalendarDays size={30} />
                  <h3>Nenhum agendamento por aqui</h3>
                  <p>Escolha outro dia ou adicione um novo cuidado.</p>
                  <button className="button-primary" onClick={() => setAdding(true)}>
                    Agendar um pet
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
              <Sparkle /> DICA PETZAP
            </span>
            <h3>Um lembrete faz a diferença.</h3>
            <p>Um “oi” na hora certa ajuda seu cliente a manter o cuidado em dia.</p>
            <a className="text-link" href="/clientes">
              Ver clientes sumidos <ArrowRight size={15} />
            </a>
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
      <button
        className="floating-add"
        aria-label="Novo agendamento"
        onClick={() => {
          setNewDate(date);
          setAdding(true);
        }}
      >
        <Plus size={28} />
      </button>
      {detail && detailPet && (
        <Modal title={`Agendamento de ${detailPet.name}`} onClose={() => setSelected(null)}>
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
                {detail.date.split("-").reverse().join("/")} · {detail.time}
              </strong>
            </div>
            <div>
              <small>Origem</small>
              <strong>{detail.bot ? "Pelo WhatsApp (bot)" : "Pelo painel"}</strong>
            </div>
          </div>
          <div className="pet-note">
            <strong>Um cuidado especial</strong>
            <p>{detailPet.notes}</p>
          </div>
          <h3 className="section-label">Atualizar status</h3>
          <div className="status-actions">
            {statuses.map((s) => (
              <button
                key={s}
                className={detail.status === s ? "chosen" : ""}
                onClick={() => {
                  changeStatus(detail.id, s);
                  if (s === "Pronto") setNotification(readyMessage(detailPet.name));
                  else setNotification(`Status de ${detailPet.name} atualizado: ${s}.`);
                }}
              >
                {detail.status === s && <Check size={17} />} {s}
              </button>
            ))}
          </div>
          <p className="simulation-note">Envios de mensagens são simulados neste protótipo.</p>
        </Modal>
      )}
      {adding && (
        <Modal title="Novo agendamento" onClose={() => setAdding(false)}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              const chosen = time || free[0];
              if (!chosen || !free.includes(chosen)) {
                setNotification("Escolha um horário livre.");
                return;
              }
              setAppointments((prev) => [
                ...prev,
                {
                  id: Math.max(...prev.map((a) => a.id), 0) + 1,
                  petId,
                  date: newDate,
                  time: chosen,
                  service,
                  status: "Agendado",
                  bot: false,
                },
              ]);
              setAdding(false);
              navigate({ search: (prev) => ({ ...prev, date: newDate, filter: "Todos" }) });
              setNotification("Agendamento criado com carinho!");
            }}
          >
            <label>
              Tutor
              <select
                value={pets.find((p) => p.id === petId)?.owner}
                onChange={(e) => setPetId(pets.find((p) => p.owner === e.target.value)?.id ?? 1)}
              >
                {Array.from(new Set(pets.map((p) => p.owner))).map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label>
              Pet
              <select value={petId} onChange={(e) => setPetId(Number(e.target.value))}>
                {pets
                  .filter((p) => p.owner === pets.find((p) => p.id === petId)?.owner)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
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
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => {
                    setNewDate(e.target.value);
                    setTime("");
                  }}
                />
              </label>
              <label>
                Horário livre
                <select
                  required
                  value={time || free[0] || ""}
                  onChange={(e) => setTime(e.target.value)}
                >
                  {free.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                  {!free.length && <option value="">Sem horários livres</option>}
                </select>
              </label>
            </div>
            <button className="button-primary" type="submit" disabled={!free.length}>
              <Plus size={18} /> Criar agendamento
            </button>
            <p className="simulation-note">Salvo apenas nesta demonstração.</p>
          </form>
        </Modal>
      )}
    </AppShell>
  );
}
function Sparkle() {
  return <PawPrint size={15} />;
}

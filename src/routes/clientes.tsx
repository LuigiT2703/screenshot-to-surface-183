import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import {
  BellRing,
  CalendarClock,
  Check,
  ChevronRight,
  Clock3,
  Heart,
  PawPrint,
  Search,
  UsersRound,
} from "lucide-react";
import { AppShell, Modal, PageHeading, PetAvatar, useDemo } from "../components/petzap";
import {
  addDays,
  demoDate,
  formatShortDate,
  isOverdue,
  pets,
  services,
  sizeLabels,
  type Pet,
} from "../lib/petzap-demo";

export const Route = createFileRoute("/clientes")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Clientes | PetZap" },
      { name: "description", content: "Tutores, pets e retornos na demonstração PetZap." },
      { property: "og:title", content: "Clientes | PetZap" },
      {
        property: "og:description",
        content: "Cada pet tem uma história. Guarde o que importa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Clientes,
});

const owners = Array.from(new Set(pets.map((p) => p.owner)));
const initials = (name: string) =>
  name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("");
const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function Clientes() {
  const { interval, reminders, setReminders, setNotification } = useDemo();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [selected, setSelected] = useState<Pet | null>(null);
  const query = normalize(search.q ?? "");
  const filtered = owners.filter((o) =>
    pets.some((p) => p.owner === o && normalize(`${o} ${p.name} ${p.breed}`).includes(query)),
  );
  const overdue = pets.filter((p) => isOverdue(p.lastVisit, interval));

  function sendReminder(pet: Pet) {
    setReminders((prev) => (prev.includes(pet.name) ? prev : [...prev, pet.name]));
    setNotification(
      `Lembrete enviado para ${pet.owner}: hora do próximo banho ${pet.female ? "da" : "do"} ${pet.name}! (simulado)`,
    );
  }

  return (
    <AppShell>
      <PageHeading
        eyebrow="LAÇOS QUE VOLTAM"
        title="Mais que clientes. Companhia."
        description="Conheça cada pet e mantenha o cuidado por perto."
      />
      <div className="client-overview">
        <div>
          <UsersRound size={23} />
          <strong>
            {owners.length} <span>tutores</span>
          </strong>
        </div>
        <div>
          <PawPrint size={23} />
          <strong>
            {pets.length} <span>pets cadastrados</span>
          </strong>
        </div>
        <div>
          <Heart size={23} />
          <strong>
            {interval} <span>dias entre banhos</span>
          </strong>
        </div>
      </div>
      <div className="clients-layout">
        <section className="panel">
          <div className="panel-header">
            <h2>Tutores e seus pets</h2>
            <span>
              {filtered.length} {filtered.length === 1 ? "tutor" : "tutores"}
            </span>
          </div>
          <label className="search-field">
            <Search size={18} />
            <input
              type="search"
              aria-label="Buscar clientes"
              placeholder="Buscar tutor, pet ou raça"
              value={search.q ?? ""}
              onChange={(e) =>
                navigate({ search: (prev) => ({ ...prev, q: e.target.value || undefined }) })
              }
            />
          </label>
          <div className="client-list">
            {filtered.map((o) => {
              const ownerPets = pets.filter((p) => p.owner === o);
              return (
                <div className="client-row" key={o}>
                  <div className="tutor-title">
                    <span className="contact-avatar">{initials(o)}</span>
                    <div>
                      <strong>{o}</strong>
                      <small>
                        {ownerPets.length} {ownerPets.length > 1 ? "pets" : "pet"}
                      </small>
                    </div>
                  </div>
                  <div className="client-pets">
                    {ownerPets.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelected(p)}
                        aria-label={`Ver ficha de ${p.name}`}
                      >
                        <PawPrint size={15} /> {p.name} <ChevronRight size={15} />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            {!filtered.length && (
              <p className="empty-inline">Nenhum tutor ou pet encontrado. Tente outro nome.</p>
            )}
          </div>
        </section>
        <aside className="panel overdue-panel">
          <div className="overdue-heading">
            <span>
              <BellRing size={23} />
            </span>
            <h2>Clientes sumidos</h2>
          </div>
          <p>
            Já passou da hora de um novo banho. Um lembrete carinhoso pode trazer esses pets de
            volta.
          </p>
          {overdue.map((p) => {
            const sent = reminders.includes(p.name);
            return (
              <div className="overdue-pet" key={p.id}>
                <button className="overdue-pet-info" onClick={() => setSelected(p)}>
                  <PetAvatar name={p.name} index={p.id} />
                  <div>
                    <strong>{p.name}</strong>
                    <small>Tutor: {p.owner}</small>
                    <span>Último banho há {p.lastVisit} dias</span>
                  </div>
                </button>
                <button
                  className={sent ? "reminder-sent" : "button-outline"}
                  disabled={sent}
                  onClick={() => sendReminder(p)}
                >
                  {sent ? <Check size={16} /> : <BellRing size={16} />}
                  {sent ? "Lembrete enviado" : "Enviar lembrete"}
                </button>
              </div>
            );
          })}
          {!overdue.length && <p>Todos os pets estão com o cuidado em dia!</p>}
          <small className="simulation-note">Lembretes são apenas uma simulação.</small>
        </aside>
      </div>
      {selected && (
        <PetSheet
          pet={selected}
          onClose={() => setSelected(null)}
          onRemind={() => sendReminder(selected)}
        />
      )}
    </AppShell>
  );
}

function PetSheet({
  pet,
  onClose,
  onRemind,
}: {
  pet: Pet;
  onClose: () => void;
  onRemind: () => void;
}) {
  const { interval, reminders, appointments, prices } = useDemo();
  const sent = reminders.includes(pet.name);
  const size = sizeLabels.indexOf(pet.size);
  const price = (service: string) => prices[services.indexOf(service)]?.[size];
  const lastDate = addDays(demoDate, -pet.lastVisit);
  const nextDate = addDays(lastDate, interval);
  const daysLeft = interval - pet.lastVisit;
  // Histórico fictício: último banho e mais dois para trás, no ritmo do intervalo.
  const history = [0, 1, 2].map((i) => ({
    date: addDays(lastDate, -i * (interval + 3)),
    service: services[(pet.id + i) % 2] ?? "Banho",
  }));
  const upcoming = appointments
    .filter((a) => a.petId === pet.id && a.date >= demoDate && a.status !== "Cancelado")
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  return (
    <Modal title="Ficha do pet" onClose={onClose}>
      <div className="detail-pet">
        <PetAvatar name={pet.name} index={pet.id} />
        <div>
          <h3>{pet.name}</h3>
          <p>Tutor: {pet.owner}</p>
        </div>
      </div>
      <div className="detail-grid">
        <div>
          <small>Raça</small>
          <strong>{pet.breed}</strong>
        </div>
        <div>
          <small>Porte</small>
          <strong>{pet.size}</strong>
        </div>
      </div>
      <div className={`return-card ${daysLeft < 0 ? "late" : ""}`}>
        <CalendarClock size={22} />
        <div>
          <small>Próximo retorno sugerido</small>
          <strong>{formatShortDate(nextDate)}</strong>
          <span>
            {daysLeft < 0
              ? `Atrasado há ${-daysLeft} ${-daysLeft === 1 ? "dia" : "dias"}`
              : daysLeft === 0
                ? "É hoje!"
                : `Daqui a ${daysLeft} ${daysLeft === 1 ? "dia" : "dias"}`}
            {" · "}a cada {interval} dias
          </span>
        </div>
      </div>
      <div className="pet-note">
        <strong>Observações</strong>
        <p>{pet.notes}</p>
      </div>
      <button
        className={`sheet-action ${sent ? "reminder-sent" : "button-primary"}`}
        disabled={sent}
        onClick={onRemind}
      >
        {sent ? <Check size={18} /> : <BellRing size={18} />}
        {sent ? "Lembrete enviado" : "Enviar lembrete"}
      </button>
      {upcoming.length > 0 && (
        <>
          <h3 className="section-label">Próximos horários</h3>
          {upcoming.map((a) => (
            <div className="history-item" key={a.id}>
              <PawPrint size={19} />
              <div>
                <strong>{a.service}</strong>
                <span>
                  {formatShortDate(a.date)} às {a.time} · {a.status}
                </span>
              </div>
            </div>
          ))}
        </>
      )}
      <h3 className="section-label">Histórico de banhos</h3>
      {history.map((h) => (
        <div className="history-item" key={h.date}>
          <Clock3 size={19} />
          <div>
            <strong>{h.service}</strong>
            <span>{formatShortDate(h.date)} · Concluído</span>
          </div>
          <span>R$ {price(h.service)}</span>
        </div>
      ))}
    </Modal>
  );
}

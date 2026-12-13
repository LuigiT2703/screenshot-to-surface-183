import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Search, ChevronRight, BellRing, PawPrint, Clock3, Heart } from "lucide-react";
import { AppShell, PageHeading, PetAvatar, Modal, useDemo } from "../components/petzap";
import { pets, isOverdue, type Pet } from "../lib/petzap-demo";
export const Route = createFileRoute("/clientes")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Clientes | PetZap" },
      { name: "description", content: "Tutores, pets e retornos na demonstração PetZap." },
      { property: "og:title", content: "Clientes | PetZap" },
      { property: "og:description", content: "Cada pet tem uma história. Guarde o que importa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Clientes,
});
function Clientes() {
  const { interval, reminders, setReminders, setNotification, appointments } = useDemo();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [selected, setSelected] = useState<Pet | null>(null);
  const owners = Array.from(new Set(pets.map((p) => p.owner)));
  const filtered = owners.filter((o) =>
    pets.some(
      (p) =>
        p.owner === o &&
        `${o} ${p.name} ${p.breed}`.toLowerCase().includes((search.q ?? "").toLowerCase()),
    ),
  );
  const overdue = pets.filter((p) => isOverdue(p.lastVisit, interval));
  return (
    <AppShell>
      <PageHeading
        eyebrow="LAÇOS QUE VOLTAM"
        title="Mais que clientes. Companhia."
        description="Conheça cada pet e mantenha o cuidado por perto."
      />
      <div className="client-overview">
        <div>
          <UsersIcon />
          <strong>
            15 <span>tutores</span>
          </strong>
        </div>
        <div>
          <PawPrint size={23} />
          <strong>
            20 <span>pets cadastrados</span>
          </strong>
        </div>
        <div>
          <Heart size={23} />
          <strong>
            {interval} <span>dias entre cuidados</span>
          </strong>
        </div>
      </div>
      <div className="clients-layout">
        <section className="panel">
          <div className="panel-header">
            <h2>Tutores e seus pets</h2>
            <span>{filtered.length} tutores</span>
          </div>
          <label className="search-field">
            <Search size={18} />
            <input
              aria-label="Buscar clientes"
              placeholder="Buscar pelo nome do tutor ou do pet"
              value={search.q ?? ""}
              onChange={(e) => navigate({ search: (prev) => ({ ...prev, q: e.target.value }) })}
            />
          </label>
          <div className="client-list">
            {filtered.map((o) => (
              <div className="client-row" key={o}>
                <div className="tutor-title">
                  <span className="contact-avatar">
                    {o
                      .split(" ")
                      .map((s) => s[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <div>
                    <strong>{o}</strong>
                    <small>
                      {pets.filter((p) => p.owner === o).length} pet
                      {pets.filter((p) => p.owner === o).length > 1 ? "s" : ""}
                    </small>
                  </div>
                </div>
                <div className="client-pets">
                  {pets
                    .filter((p) => p.owner === o)
                    .map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelected(p)}
                        aria-label={`Ver ficha de ${p.name}`}
                      >
                        <PawPrint size={15} />
                        {p.name}
                        <ChevronRight size={14} />
                      </button>
                    ))}
                </div>
              </div>
            ))}
            {!filtered.length && (
              <p className="empty-inline">Nenhum tutor encontrado. Tente outro nome.</p>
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
          {overdue.map((p) => (
            <div className="overdue-pet" key={p.id}>
              <div>
                <PetAvatar name={p.name} index={p.id} />
                <div>
                  <strong>{p.name}</strong>
                  <small>{p.owner}</small>
                  <span>Último banho há {p.lastVisit} dias</span>
                </div>
              </div>
              <button
                className={reminders.includes(p.name) ? "reminder-sent" : "button-outline"}
                disabled={reminders.includes(p.name)}
                onClick={() => {
                  setReminders((prev) => [...prev, p.name]);
                  setNotification(
                    `Lembrete enviado para ${p.owner} sobre ${p.name}. Envio simulado.`,
                  );
                }}
              >
                <BellRing size={15} />
                {reminders.includes(p.name) ? "Lembrete enviado" : "Enviar lembrete"}
              </button>
            </div>
          ))}
          {!overdue.length && <p>Todos os pets estão com o cuidado em dia!</p>}
          <small className="simulation-note">Lembretes são apenas uma simulação.</small>
        </aside>
      </div>
      {selected && (
        <Modal title={`Ficha de ${selected.name}`} onClose={() => setSelected(null)}>
          <div className="detail-pet">
            <PetAvatar name={selected.name} index={selected.id} />
            <div>
              <h3>{selected.name}</h3>
              <p>
                {selected.breed} · Porte {selected.size}
              </p>
            </div>
          </div>
          <div className="detail-grid">
            <div>
              <small>Tutor</small>
              <strong>{selected.owner}</strong>
            </div>
            <div>
              <small>Próximo retorno sugerido</small>
              <strong>
                {Math.max(0, interval - selected.lastVisit)} dias
                {isOverdue(selected.lastVisit, interval) ? " · Já está na hora!" : ""}
              </strong>
            </div>
          </div>
          <div className="pet-note">
            <strong>Observações</strong>
            <p>{selected.notes}</p>
          </div>
          <h3 className="section-label">Histórico de banhos</h3>
          <div className="history-item">
            <Clock3 size={19} />
            <div>
              <strong>Banho e Tosa</strong>
              <span>Há {selected.lastVisit} dias · Concluído</span>
            </div>
            <span>R$ 95,00</span>
          </div>
          <div className="history-item">
            <Clock3 size={19} />
            <div>
              <strong>Banho</strong>
              <span>Há {selected.lastVisit + 20} dias · Concluído</span>
            </div>
            <span>R$ 60,00</span>
          </div>
          {appointments
            .filter((a) => a.petId === selected.id)
            .map((a) => (
              <div className="history-item" key={a.id}>
                <PawPrint size={19} />
                <div>
                  <strong>{a.service}</strong>
                  <span>
                    {a.date.split("-").reverse().join("/")} · {a.time}
                  </span>
                </div>
                <span>{a.status}</span>
              </div>
            ))}
        </Modal>
      )}
    </AppShell>
  );
}
function UsersIcon() {
  return <Heart size={23} />;
}

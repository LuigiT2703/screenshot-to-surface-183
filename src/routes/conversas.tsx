import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { ArrowLeft, Bot, MessageCircle, Search, Send, CheckCheck, UserRound } from "lucide-react";
import { AppShell, PageHeading, useDemo } from "../components/petzap";
import { conversations } from "../lib/petzap-demo";
export const Route = createFileRoute("/conversas")({
  validateSearch: z.object({ chat: z.number().optional(), q: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Conversas | PetZap" },
      { name: "description", content: "Conversas demonstrativas do assistente PetZap." },
      { property: "og:title", content: "Conversas | PetZap" },
      {
        property: "og:description",
        content: "Seu assistente cuida das conversas. Você cuida dos pets.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Conversas,
});
function Conversas() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { messages, setMessages, handoffs, setHandoffs, setNotification } = useDemo();
  const [draft, setDraft] = useState("");
  const chat = conversations.find((c) => c.id === search.chat);
  const list = conversations.filter((c) =>
    `${c.owner} ${c.pet}`.toLowerCase().includes((search.q ?? "").toLowerCase()),
  );
  return (
    <AppShell>
      <PageHeading
        eyebrow="CONVERSAS QUE APROXIMAM"
        title="Cada tutor, bem atendido."
        description="O PetZap responde. Você entra quando faz a diferença."
      />
      <div className={`conversation-layout ${chat ? "chat-open" : ""}`}>
        <section className="conversation-list">
          <div className="list-heading">
            <h2>WhatsApp</h2>
            <span className="online-label">
              <i /> Assistente online
            </span>
          </div>
          <label className="search-field">
            <Search size={18} />
            <input
              aria-label="Buscar conversas"
              placeholder="Buscar tutor ou pet"
              value={search.q ?? ""}
              onChange={(e) => navigate({ search: (prev) => ({ ...prev, q: e.target.value }) })}
            />
          </label>
          {list.map((c) => (
            <button
              key={c.id}
              className={`conversation-item ${handoffs[c.id] ? "needs-human" : ""} ${chat?.id === c.id ? "selected" : ""}`}
              onClick={() => navigate({ search: (prev) => ({ ...prev, chat: c.id }) })}
            >
              <span className="contact-avatar">
                {c.owner
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <div>
                <div className="conversation-name">
                  <strong>{c.owner}</strong>
                  <small>{c.time}</small>
                </div>
                <span className="contact-pet">
                  Tutor{c.owner.endsWith("a") ? "a" : ""} de {c.pet}
                </span>
                <p>{messages[c.id]?.at(-1)?.text ?? c.preview}</p>
                {handoffs[c.id] && <span className="human-badge">Precisa de você</span>}
              </div>
            </button>
          ))}
          {!list.length && <p className="empty-inline">Nenhuma conversa encontrada.</p>}
          <div className="list-foot">
            <Bot size={17} /> Respostas automáticas, cuidado de verdade.
          </div>
        </section>
        <section className="chat-panel">
          {chat ? (
            <>
              <div className="chat-header">
                <button
                  className="mobile-back icon-button"
                  aria-label="Voltar para conversas"
                  onClick={() => navigate({ search: (prev) => ({ ...prev, chat: undefined }) })}
                >
                  <ArrowLeft size={20} />
                </button>
                <span className="contact-avatar">
                  {chat.owner
                    .split(" ")
                    .map((s) => s[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <div>
                  <h3>{chat.owner}</h3>
                  <span>
                    Tutor de {chat.pet} ·{" "}
                    {handoffs[chat.id] ? "Você está no atendimento" : "PetZap está no atendimento"}
                  </span>
                </div>
                <MessageCircle size={21} />
              </div>
              {handoffs[chat.id] && (
                <div className="handoff-banner">
                  <UserRound size={17} /> O PetZap passou esta conversa para você.
                </div>
              )}
              <div className="chat-messages">
                <span className="chat-date">Hoje</span>
                {[...chat.messages, ...(messages[chat.id] ?? [])].map((m, i) => (
                  <div key={i} className={`message message-${m.who}`}>
                    {m.who === "bot" && (
                      <span className="message-label">
                        <Bot size={13} /> PetZap
                      </span>
                    )}
                    {m.who === "owner" && <span className="message-label">Você</span>}
                    <p>{m.text}</p>
                    <small>
                      10:{String(20 + i).padStart(2, "0")}{" "}
                      {m.who !== "tutor" && <CheckCheck size={12} />}
                    </small>
                  </div>
                ))}
              </div>
              <form
                className="chat-input"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  setMessages((prev) => ({
                    ...prev,
                    [chat.id]: [...(prev[chat.id] ?? []), { who: "owner", text: draft.trim() }],
                  }));
                  setHandoffs((prev) => ({ ...prev, [chat.id]: true }));
                  setDraft("");
                }}
              >
                <input
                  aria-label="Mensagem para o tutor"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Escreva sua mensagem..."
                />
                <button
                  className="button-primary"
                  type="submit"
                  aria-label="Enviar mensagem"
                  disabled={!draft.trim()}
                >
                  <Send size={20} />
                </button>
              </form>
              <div className="chat-bottom">
                <small>Mensagens simuladas · sem envio real</small>
                <button
                  className="text-link"
                  onClick={() => {
                    setHandoffs((prev) => ({ ...prev, [chat.id]: false }));
                    setNotification("Conversa devolvida para o PetZap.");
                    setMessages((prev) => ({
                      ...prev,
                      [chat.id]: [
                        ...(prev[chat.id] ?? []),
                        {
                          who: "bot",
                          text: "O PetZap voltou ao atendimento. Estou por aqui se precisar!",
                        },
                      ],
                    }));
                  }}
                >
                  <Bot size={16} /> Devolver pro bot
                </button>
              </div>
            </>
          ) : (
            <div className="chat-empty">
              <span>
                <MessageCircle size={40} />
              </span>
              <h2>Um cuidado em cada conversa.</h2>
              <p>
                Selecione um tutor para acompanhar o atendimento
                <br />
                ou responder com seu toque pessoal.
              </p>
              <small>
                <Bot size={16} /> Seu assistente está por aqui, 24h.
              </small>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

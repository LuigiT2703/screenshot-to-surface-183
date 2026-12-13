import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import {
  ArrowLeft,
  Bot,
  CheckCheck,
  MessageCircle,
  PawPrint,
  Search,
  Send,
  UserRound,
} from "lucide-react";
import { AppShell, PageHeading, useDemo } from "../components/petzap";
import { conversations, type Conversation, type Message } from "../lib/petzap-demo";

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

const initials = (name: string) =>
  name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("");

function Conversas() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { messages, handoffs } = useDemo();
  const chat = conversations.find((c) => c.id === search.chat);
  const query = (search.q ?? "").toLowerCase();
  const all = (c: Conversation) => [...c.messages, ...(messages[c.id] ?? [])];
  // Quem precisa de você vem primeiro; o resto mantém a ordem original.
  const list = conversations
    .filter((c) => `${c.owner} ${c.pet}`.toLowerCase().includes(query))
    .sort((a, b) => Number(!!handoffs[b.id]) - Number(!!handoffs[a.id]));

  return (
    <AppShell>
      <PageHeading
        eyebrow="CONVERSAS QUE APROXIMAM"
        title="Cada tutor, bem atendido."
        description="O PetZap responde. Você entra quando faz a diferença."
      />
      <div className={`conversation-layout ${chat ? "chat-open" : ""}`}>
        <section className="conversation-list" aria-label="Conversas">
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
              onChange={(e) =>
                navigate({ search: (prev) => ({ ...prev, q: e.target.value || undefined }) })
              }
            />
          </label>
          {list.map((c) => {
            const last = all(c).at(-1);
            return (
              <button
                key={c.id}
                className={`conversation-item ${handoffs[c.id] ? "needs-human" : ""} ${chat?.id === c.id ? "selected" : ""}`}
                onClick={() => navigate({ search: (prev) => ({ ...prev, chat: c.id }) })}
              >
                <span className="contact-avatar">{initials(c.owner)}</span>
                <div>
                  <div className="conversation-name">
                    <strong>{c.owner}</strong> <small>{last?.time}</small>
                  </div>
                  <span className="contact-pet">
                    <PawPrint size={13} /> {c.pet}
                  </span>
                  <p>
                    {last?.who === "bot" ? "PetZap: " : last?.who === "owner" ? "Você: " : ""}
                    {last?.text}
                  </p>
                  {handoffs[c.id] && <span className="human-badge">Precisa de você</span>}
                </div>
              </button>
            );
          })}
          {!list.length && <p className="empty-inline">Nenhuma conversa encontrada.</p>}
          <div className="list-foot">
            <Bot size={17} /> Respostas automáticas, cuidado de verdade.
          </div>
        </section>
        <section className="chat-panel" aria-label="Conversa aberta">
          {chat ? (
            <ChatView
              key={chat.id}
              chat={chat}
              history={all(chat)}
              onBack={() => navigate({ search: (prev) => ({ ...prev, chat: undefined }) })}
            />
          ) : (
            <div className="chat-empty">
              <span>
                <MessageCircle size={40} />
              </span>
              <h2>Um cuidado em cada conversa.</h2>
              <p>Toque em um tutor para acompanhar o atendimento ou responder do seu jeito.</p>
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

function ChatView({
  chat,
  history,
  onBack,
}: {
  chat: Conversation;
  history: Message[];
  onBack: () => void;
}) {
  const { setMessages, handoffs, setHandoffs, setNotification } = useDemo();
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const human = !!handoffs[chat.id];

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [history.length]);

  const add = (message: Message) =>
    setMessages((prev) => ({ ...prev, [chat.id]: [...(prev[chat.id] ?? []), message] }));

  function send(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    add({ who: "owner", text, time: "agora" });
    setHandoffs((prev) => ({ ...prev, [chat.id]: true }));
    setDraft("");
  }

  function giveBack() {
    setHandoffs((prev) => ({ ...prev, [chat.id]: false }));
    add({
      who: "bot",
      time: "agora",
      text: `Oi, ${chat.owner.split(" ")[0]}! O PetZap voltou ao atendimento. Se precisar de algo, é só chamar.`,
    });
    setNotification("Conversa devolvida para o PetZap.");
  }

  return (
    <>
      <div className="chat-header">
        <button
          className="mobile-back icon-button"
          aria-label="Voltar para conversas"
          onClick={onBack}
        >
          <ArrowLeft size={22} />
        </button>
        <span className="contact-avatar">{initials(chat.owner)}</span>
        <div>
          <h3>{chat.owner}</h3>
          <span>
            {chat.pet} · {human ? "Você está no atendimento" : "PetZap está atendendo"}
          </span>
        </div>
      </div>
      {human && (
        <div className="handoff-banner">
          <UserRound size={17} /> Você está no atendimento. O PetZap só volta quando você devolver.
        </div>
      )}
      <div className="chat-messages" ref={scroller}>
        <span className="chat-date">Hoje</span>
        {history.map((m, i) => (
          <div key={i} className={`message message-${m.who}`}>
            {m.who === "bot" && (
              <span className="message-label">
                <Bot size={14} /> PetZap
              </span>
            )}
            {m.who === "owner" && <span className="message-label">Você</span>}
            <p>{m.text}</p>
            <small>
              {m.time} {m.who !== "tutor" && <CheckCheck size={13} aria-label="Entregue" />}
            </small>
          </div>
        ))}
      </div>
      <form className="chat-input" onSubmit={send}>
        <input
          aria-label="Mensagem para o tutor"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={human ? "Escreva sua mensagem..." : "Escreva para assumir a conversa..."}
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
        {human ? (
          <button className="button-outline give-back" onClick={giveBack}>
            <Bot size={17} /> Devolver pro bot
          </button>
        ) : (
          <small className="bot-active">
            <Bot size={14} /> PetZap atendendo
          </small>
        )}
      </div>
    </>
  );
}

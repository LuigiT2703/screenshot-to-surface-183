import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  CalendarDays,
  MessageCircle,
  UsersRound,
  Settings2,
  PawPrint,
  ChevronDown,
  ArrowUpRight,
  Bot,
  Bell,
  Check,
  X,
  ArrowRight,
} from "lucide-react";
import {
  conversations,
  initialAppointments,
  initialPrices,
  pets,
  type Status,
} from "../lib/petzap-demo";
const Context = createContext<ReturnType<typeof useDemoState> | null>(null);
function useDemoState() {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [prices, setPrices] = useState(initialPrices);
  const [interval, setInterval] = useState(20);
  const [notification, setNotification] = useState("");
  const [reminders, setReminders] = useState<string[]>([]);
  const [messages, setMessages] = useState<Record<number, { who: string; text: string }[]>>({});
  const [handoffs, setHandoffs] = useState<Record<number, boolean>>({ 1: true });
  const [hours, setHours] = useState([
    "Fechado",
    "08:00–18:00",
    "08:00–18:00",
    "08:00–18:00",
    "08:00–18:00",
    "08:00–18:00",
    "08:00–16:00",
  ]);
  const changeStatus = (id: number, status: Status) =>
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  return {
    appointments,
    setAppointments,
    prices,
    setPrices,
    interval,
    setInterval,
    notification,
    setNotification,
    reminders,
    setReminders,
    messages,
    setMessages,
    handoffs,
    setHandoffs,
    hours,
    setHours,
    changeStatus,
  };
}
export function DemoProvider({ children }: { children: ReactNode }) {
  const state = useDemoState();
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("DemoProvider ausente");
  return value;
}
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-icon">
        <PawPrint size={24} />
      </span>
      <span>
        Pet<span className="brand-zap">Zap</span>
      </span>
    </span>
  );
}
const nav = [
  { to: "/" as const, label: "Agenda", icon: CalendarDays },
  { to: "/conversas" as const, label: "Conversas", icon: MessageCircle },
  { to: "/clientes" as const, label: "Clientes", icon: UsersRound },
  { to: "/ajustes" as const, label: "Ajustes", icon: Settings2 },
];
export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { notification, setNotification, handoffs } = useDemo();
  const [notice, setNotice] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const pending = Object.values(handoffs).filter(Boolean).length;
  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    if (!notification) return;
    const timer = window.setTimeout(() => setNotification(""), 4500);
    return () => window.clearTimeout(timer);
  }, [notification, setNotification]);
  return (
    <div className="app-shell" data-testid={hydrated ? "app-ready" : "app-loading"}>
      <aside className="sidebar">
        <Link to="/" aria-label="PetZap — Agenda">
          <Brand />
        </Link>
        <div className="workspace">
          <span className="store-avatar">
            <PawPrint size={20} />
          </span>
          <div>
            <strong>Banho e Tosa Demo</strong>
            <small>Seu espaço de cuidado</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-caption">SEU DIA A DIA</div>
        <nav>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className={`nav-item ${path === n.to ? "active" : ""}`}>
              <n.icon size={21} />
              {n.label}
              {n.label === "Conversas" && pending > 0 && (
                <span className="nav-count">{pending}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="bot-mini">
            <span className="online-dot" />
            <strong>Seu assistente está online</strong>
            <p>
              Cuidando das conversas.
              <br />
              Você cuida dos pets.
            </p>
            <Bot size={32} />
          </div>
          <Link to="/site" className="site-link">
            Conheça o PetZap <ArrowUpRight size={16} />
          </Link>
          <div className="owner">
            <span>BT</span>
            <div>
              <strong>Banho e Tosa Demo</strong>
              <small>Modo demonstração</small>
            </div>
          </div>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="desktop-breadcrumb">
            Seu espaço <span>/</span> <strong>{nav.find((n) => n.to === path)?.label}</strong>
          </div>
          <Link className="mobile-brand" to="/">
            <Brand />
          </Link>
          <div className="topbar-right">
            <span className="demo-pill">Modo demonstração</span>
            <button
              className="icon-button"
              aria-label="Notificações"
              onClick={() => setNotice(!notice)}
            >
              <Bell size={20} />
              <i />
            </button>
            <span className="user-avatar">BT</span>
          </div>
          {notice && (
            <div className="notification-popover">
              <strong>Você está em dia!</strong>
              <p>Os lembretes de hoje foram enviados na demonstração.</p>
              <small>Nenhuma mensagem real é enviada.</small>
            </div>
          )}
        </header>
        <main>{children}</main>
        <footer className="app-footer">
          <span>
            <PawPrint size={14} /> Feito para quem cuida.
          </span>
          <span>PetZap · Modo demonstração</span>
        </footer>
      </div>
      <nav className="bottom-nav" aria-label="Navegação principal">
        {nav.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className={path === n.to ? "active" : ""}
            aria-current={path === n.to ? "page" : undefined}
          >
            <span className="nav-icon">
              <n.icon size={22} />
              {n.label === "Conversas" && pending > 0 && (
                <i aria-label="Conversa precisa de você" />
              )}
            </span>
            <span>{n.label}</span>
          </Link>
        ))}
      </nav>
      {notification && (
        <div role="status" className="toast" key={notification}>
          <Check size={20} />
          <span>{notification}</span>
          <button aria-label="Fechar aviso" onClick={() => setNotification("")}>
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`status-badge status-${status.toLowerCase().replaceAll(" ", "-")}`}>
      <i />
      {status}
    </span>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", listener);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", listener);
      document.body.style.overflow = old;
    };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-title">
          <h2>{title}</h2>
          <button autoFocus aria-label="Fechar painel" className="icon-button" onClick={onClose}>
            <X size={22} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
export function PetAvatar({ name, index = 0 }: { name: string; index?: number }) {
  return (
    <span className={`pet-avatar pet-tone-${index % 4}`}>
      <PawPrint size={24} />
      <span>{name.charAt(0)}</span>
    </span>
  );
}
export function BotCard() {
  return (
    <div className="assistant-card">
      <div className="assistant-top">
        <span className="assistant-icon">
          <Bot size={25} />
        </span>
        <span className="online-label">
          <i /> Online
        </span>
      </div>
      <h3>
        Um par de mãos a mais.
        <br />
        Sempre por perto.
      </h3>
      <p>
        Enquanto você cuida dos pets,
        <br />o PetZap cuida do WhatsApp.
      </p>
      <div className="assistant-stat">
        <Check size={16} /> Agendamentos automáticos
      </div>
      <div className="assistant-stat">
        <Check size={16} /> Lembretes para os tutores
      </div>
      <Link to="/conversas">
        Ver conversas <ArrowRight size={17} />
      </Link>
    </div>
  );
}
export function NeedYou() {
  const { handoffs } = useDemo();
  const waiting = conversations.filter((c) => handoffs[c.id]);
  const first = waiting[0];
  if (!first) return null;
  const pet = pets.find((p) => p.name === first.pet);
  return (
    <Link to="/conversas" search={{ chat: first.id }} className="need-you-card">
      <span className="need-icon">
        <MessageCircle size={21} />
      </span>
      <div>
        <strong>
          {waiting.length === 1
            ? "Uma conversa precisa de você"
            : `${waiting.length} conversas precisam de você`}
        </strong>
        <p>
          {first.owner.split(" ")[0]} está esperando sua resposta sobre {pet?.female ? "a" : "o"}{" "}
          {first.pet}.
        </p>
        <span>
          Responder agora <ArrowUpRight size={14} />
        </span>
      </div>
    </Link>
  );
}

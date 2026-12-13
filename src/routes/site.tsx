import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  CalendarDays,
  Check,
  Clock3,
  MessageCircle,
  PawPrint,
  BellRing,
  Heart,
  ArrowUpRight,
} from "lucide-react";
import { Brand } from "../components/petzap";
const WHATSAPP_CONTATO = "5511999999999";
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_CONTATO}?text=Oi!%20Vi%20o%20PetZap%20e%20quero%20testar%20no%20meu%20banho%20e%20tosa.`;
export const Route = createFileRoute("/site")({
  head: () => ({
    meta: [
      { title: "PetZap | Mais cuidado. Menos WhatsApp." },
      {
        name: "description",
        content: "Seu banho e tosa atendendo no WhatsApp 24h, sem você parar a tosa.",
      },
      { property: "og:title", content: "PetZap | Mais cuidado. Menos WhatsApp." },
      {
        property: "og:description",
        content: "Uma agenda e um assistente para pequenos banhos e tosas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Site,
});
function CTA() {
  return (
    <a className="button-primary" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
      Quero testar grátis <ArrowUpRight size={19} />
    </a>
  );
}
function Site() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link to="/site" aria-label="PetZap">
          <Brand />
        </Link>
        <nav>
          <a href="#como-funciona">Como funciona</a>
          <a href="#beneficios">Benefícios</a>
          <a href="#plano">Seu plano</a>
        </nav>
        <Link to="/" className="button-outline">
          Explorar demonstração <ArrowRight size={16} />
        </Link>
      </header>
      <section className="landing-hero">
        <div>
          <span className="landing-eyebrow">
            <PawPrint size={16} /> PARA QUEM CUIDA DE PETS
          </span>
          <h1>
            Seu banho e tosa atendendo no WhatsApp <em>24h,</em> sem você parar a tosa.
          </h1>
          <p>
            O PetZap responde aos tutores, organiza sua agenda e lembra do próximo banho. Você fica
            com a melhor parte: cuidar dos pets.
          </p>
          <CTA />
          <span className="hero-small">
            <Check size={15} /> Conheça a ideia na demonstração. Sem complicação.
          </span>
          <div className="hero-features">
            <span>
              <Bot size={18} /> Atendimento automático
            </span>
            <span>
              <CalendarDays size={18} /> Agenda organizada
            </span>
          </div>
        </div>
        <div className="phone-scene">
          <div className="floating-note note-one">
            <CalendarDays size={22} />
            <div>
              <strong>Mais um banho marcado</strong>
              <span>Mel · Sábado, 10h</span>
            </div>
            <Check size={17} />
          </div>
          <div className="phone-mockup">
            <div className="phone-notch" />
            <div className="phone-time">
              9:41 <span>•••</span>
            </div>
            <div className="phone-chat-header">
              <span>
                <PawPrint size={23} />
              </span>
              <div>
                <strong>Banho e Tosa Demo</strong>
                <small>PetZap · online</small>
              </div>
              <MessageCircle size={19} />
            </div>
            <div className="phone-chat">
              <span className="chat-date">Hoje</span>
              <div className="message message-tutor">
                <p>Oi! Quanto é o banho para porte médio?</p>
                <small>09:41</small>
              </div>
              <div className="message message-bot">
                <span className="message-label">
                  <Bot size={12} /> PetZap
                </span>
                <p>Olá! O banho fica R$ 60. Temos sábado às 10h ou às 14h. Qual fica melhor?</p>
                <small>09:41</small>
              </div>
              <div className="message message-tutor">
                <p>Sábado às 10h, para a Mel!</p>
                <small>09:42</small>
              </div>
              <div className="message message-bot">
                <span className="message-label">
                  <Bot size={12} /> PetZap
                </span>
                <p>Combinado! O banho da Mel está marcado. Te lembro um dia antes. Até lá!</p>
                <small>09:42</small>
              </div>
            </div>
            <div className="phone-input">
              Mensagem <MessageCircle size={16} />
            </div>
          </div>
          <div className="floating-note note-two">
            <BellRing size={21} />
            <div>
              <strong>O próximo cuidado não fica esquecido.</strong>
              <span>Lembretes com carinho, na hora certa.</span>
            </div>
          </div>
        </div>
      </section>
      <section className="landing-problem">
        <span className="eyebrow">A GENTE SABE COMO É</span>
        <h2>
          Uma mão na tosa.
          <br />A outra no WhatsApp?
        </h2>
        <div>
          <article>
            <MessageCircle size={25} />
            <h3>Mensagens que não param</h3>
            <p>Preço, horário, confirmação… tudo chega enquanto você está cuidando de um pet.</p>
          </article>
          <article>
            <Clock3 size={25} />
            <h3>Uma agenda para organizar</h3>
            <p>Entre uma conversa e outra, um horário pode se perder e o seu dia fica corrido.</p>
          </article>
          <article>
            <Heart size={25} />
            <h3>Clientes que somem</h3>
            <p>
              O tutor esquece do próximo banho. Você esquece de lembrar. O cuidado fica para depois.
            </p>
          </article>
        </div>
      </section>
      <section className="landing-how" id="como-funciona">
        <span className="eyebrow">SIMPLES, DO PRIMEIRO OI AO PRÓXIMO BANHO</span>
        <h2>Seu novo ajudante, em 3 passos.</h2>
        <div className="steps">
          <article>
            <span>01</span>
            <h3>Conte como você trabalha</h3>
            <p>Defina serviços, preços e horários do seu banho e tosa.</p>
          </article>
          <article>
            <span>02</span>
            <h3>O PetZap cuida da conversa</h3>
            <p>O tutor pergunta, escolhe um horário e deixa o banho marcado.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Você cuida do pet</h3>
            <p>Acompanhe a agenda e avise quando estiver pronto. O resto fica organizado.</p>
          </article>
        </div>
      </section>
      <section id="beneficios" className="landing-benefits">
        <div>
          <span className="eyebrow">MENOS CORRERIA. MAIS CUIDADO.</span>
          <h2>
            Um dia mais leve
            <br />
            para você e seus clientes.
          </h2>
          <p>Feito para a rotina de quem tem um pequeno banho e tosa. Sem telas complicadas.</p>
          <Link to="/" className="text-link">
            Veja como fica na prática <ArrowRight size={18} />
          </Link>
        </div>
        <div>
          {[
            {
              icon: CalendarDays,
              title: "Agenda automática",
              text: "O horário escolhido pelo tutor aparece na sua agenda.",
            },
            {
              icon: BellRing,
              title: "O próximo banho não fica para depois",
              text: "Um convite de retorno ajuda o tutor a manter o cuidado em dia.",
            },
            {
              icon: PawPrint,
              title: "Pet pronto, tutor avisado",
              text: "Um toque e o aviso de pet pronto chega para quem está esperando.",
            },
          ].map((b) => (
            <article key={b.title}>
              <span>
                <b.icon size={24} />
              </span>
              <div>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="plano" className="landing-pricing">
        <span className="eyebrow">UM AJUDANTE PARA CHAMAR DE SEU</span>
        <h2>Mais tempo para o que importa.</h2>
        <div className="pricing-card">
          <Bot size={32} />
          <h3>PetZap para seu banho e tosa</h3>
          <strong>
            [PREÇO]<small>/mês</small>
          </strong>
          <p>Valor a definir · apresentação do produto</p>
          <ul>
            <li>
              <Check size={17} /> Atendimento automático no WhatsApp
            </li>
            <li>
              <Check size={17} /> Agenda e cadastro dos pets
            </li>
            <li>
              <Check size={17} /> Lembretes e avisos para os tutores
            </li>
            <li>
              <Check size={17} /> Você assume a conversa quando precisar
            </li>
          </ul>
          <CTA />
        </div>
      </section>
      <section className="landing-faq">
        <span className="eyebrow">AINDA TEM UMA DÚVIDA?</span>
        <h2>Vamos conversar.</h2>
        {[
          {
            q: "Preciso entender de tecnologia?",
            a: "A ideia é ser simples: você define os serviços e acompanha tudo pelo celular. Explore a demonstração para conhecer as telas.",
          },
          {
            q: "E quando o tutor precisa falar comigo?",
            a: "O PetZap destaca a conversa com “Precisa de você”. Você pode responder e, depois, devolver o atendimento ao bot.",
          },
          {
            q: "O PetZap já envia mensagens de verdade?",
            a: "Esta versão é um protótipo visual. As mensagens, os agendamentos e os lembretes são fictícios. Não existe conexão real com o WhatsApp.",
          },
          {
            q: "Posso usar no celular e no computador?",
            a: "Sim. A interface foi pensada primeiro para celular e também se adapta ao computador.",
          },
        ].map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>
      <footer className="landing-footer">
        <Brand />
        <p>Mais cuidado. Menos correria.</p>
        <span>Protótipo demonstrativo · Dados fictícios</span>
        <Link to="/">
          Abrir demonstração <ArrowRight size={16} />
        </Link>
      </footer>
    </div>
  );
}

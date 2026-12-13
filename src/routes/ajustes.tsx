import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BellRing, Bot, Clock3, PawPrint, RotateCcw, Save } from "lucide-react";
import { AppShell, PageHeading, useDemo } from "../components/petzap";
import { services, sizeLabels, weekdayNames, type DayHours } from "../lib/petzap-demo";

export const Route = createFileRoute("/ajustes")({
  head: () => ({
    meta: [
      { title: "Ajustes | PetZap" },
      {
        name: "description",
        content: "Serviços, preços e mensagens da loja demonstrativa PetZap.",
      },
      { property: "og:title", content: "Ajustes | PetZap" },
      { property: "og:description", content: "Seu jeito de cuidar, em cada detalhe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Ajustes,
});

// Segunda a sábado primeiro; domingo por último, como a maioria das lojas lê a semana.
const dayOrder = [1, 2, 3, 4, 5, 6, 0];
const shortTime = (time: string) => time.replace(":00", "h").replace(":", "h");

function Ajustes() {
  const demo = useDemo();
  const [prices, setPrices] = useState(demo.prices);
  const [hours, setHours] = useState(demo.hours);
  const [interval, setInterval] = useState(String(demo.interval));

  const intervalNumber = Number(interval);
  const intervalValid =
    Number.isInteger(intervalNumber) && intervalNumber >= 1 && intervalNumber <= 365;
  const badHours = hours.map((h, i) => (h.open && h.start >= h.end ? i : -1)).filter((i) => i >= 0);
  const valid = intervalValid && badHours.length === 0;
  const dirty =
    JSON.stringify([prices, hours, intervalNumber]) !==
    JSON.stringify([demo.prices, demo.hours, demo.interval]);

  function save() {
    if (!valid) {
      demo.setNotification("Confira os campos destacados antes de salvar.");
      return;
    }
    demo.setPrices(prices);
    demo.setHours(hours);
    demo.setInterval(intervalNumber);
    demo.setNotification("Ajustes salvos! O PetZap já usa os novos valores nesta demonstração.");
  }

  function discard() {
    setPrices(demo.prices);
    setHours(demo.hours);
    setInterval(String(demo.interval));
  }

  const setDay = (index: number, patch: Partial<DayHours>) =>
    setHours((prev) => prev.map((h, i) => (i === index ? { ...h, ...patch } : h)));

  const banhoP = prices[0]?.[0] ?? 0;
  const monday = hours[1];
  const previews = [
    {
      title: "Lembrete 24h antes",
      icon: BellRing,
      text: "Oi, Ana! Passando pra lembrar: amanhã, às 10h, tem banho da Mel aqui no Banho e Tosa Demo. Posso confirmar? É só responder SIM ou me pedir outro horário.",
      time: "10:00",
    },
    {
      title: "Pet pronto",
      icon: PawPrint,
      text: `Oi, Ana! A Mel já está prontinha e cheirosa. Pode vir buscar${monday?.open ? ` até as ${shortTime(monday.end)}` : ""}. Valor do banho: R$ ${banhoP}.`,
      time: "11:20",
    },
    {
      title: "Convite de retorno",
      icon: Bot,
      text: `Oi, Ana! Já faz ${intervalValid ? intervalNumber : demo.interval} dias desde o último banho da Mel. Que tal deixar o próximo marcado? Tenho horários livres esta semana.`,
      time: "09:00",
    },
  ];

  return (
    <AppShell>
      <PageHeading
        eyebrow="DO SEU JEITO"
        title="Seu cuidado, suas regras."
        description="Deixe o PetZap com a cara do seu banho e tosa."
        action={
          <div className="settings-actions">
            {dirty && <span className="unsaved">Alterações não salvas</span>}
            <button className="button-primary" onClick={save} disabled={!dirty}>
              <Save size={18} /> {dirty ? "Salvar ajustes" : "Tudo salvo"}
            </button>
          </div>
        }
      />
      <div className="settings-layout">
        <section className="panel">
          <div className="panel-header">
            <h2>
              <PawPrint size={21} /> Serviços e preços
            </h2>
            <span>Valores em R$</span>
          </div>
          <p className="panel-description">
            O assistente usa esses preços para responder aos tutores.
          </p>
          <div className="price-table-wrap">
            <table className="price-table">
              <thead>
                <tr>
                  <th>Serviço</th>
                  {sizeLabels.map((s) => (
                    <th key={s}>Porte {s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {services.map((service, i) => (
                  <tr key={service}>
                    <th scope="row">{service}</th>
                    {(prices[i] ?? []).map((price, j) => (
                      <td key={j} data-size={`Porte ${sizeLabels[j]}`}>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          step="5"
                          aria-label={`${service}, porte ${sizeLabels[j]}, em reais`}
                          value={price}
                          onChange={(e) =>
                            setPrices((prev) =>
                              prev.map((row, ri) =>
                                ri === i
                                  ? row.map((p, pi) =>
                                      pi === j ? Math.max(0, Number(e.target.value) || 0) : p,
                                    )
                                  : row,
                              ),
                            )
                          }
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel hours-panel">
          <div className="panel-header">
            <h2>
              <Clock3 size={21} /> Horário de funcionamento
            </h2>
          </div>
          <p className="panel-description">O PetZap só oferece horários dentro do expediente.</p>
          {dayOrder.map((i) => {
            const h = hours[i]!;
            const bad = badHours.includes(i);
            return (
              <div className={`hour-row ${bad ? "invalid" : ""}`} key={i}>
                <label className="day-toggle">
                  <input
                    type="checkbox"
                    checked={h.open}
                    onChange={(e) => setDay(i, { open: e.target.checked })}
                  />
                  <span className="switch" aria-hidden="true" />
                  <span>{weekdayNames[i]}</span>
                </label>
                {h.open ? (
                  <div className="hour-fields">
                    <input
                      type="time"
                      step="1800"
                      aria-label={`${weekdayNames[i]}: abre às`}
                      value={h.start}
                      onChange={(e) => setDay(i, { start: e.target.value })}
                    />
                    <span>às</span>
                    <input
                      type="time"
                      step="1800"
                      aria-label={`${weekdayNames[i]}: fecha às`}
                      value={h.end}
                      onChange={(e) => setDay(i, { end: e.target.value })}
                    />
                  </div>
                ) : (
                  <span className="closed-label">Fechado</span>
                )}
                {bad && (
                  <small className="field-error">
                    O horário de fechar precisa ser depois do de abrir.
                  </small>
                )}
              </div>
            );
          })}
        </section>
        <section className="panel return-panel">
          <div className="panel-header">
            <h2>
              <BellRing size={21} /> Retorno dos pets
            </h2>
          </div>
          <p className="panel-description">
            Depois de quantos dias o PetZap deve sugerir um novo banho?
          </p>
          <label className={`interval-field ${intervalValid ? "" : "invalid"}`}>
            <input
              type="number"
              inputMode="numeric"
              aria-label="Intervalo de retorno em dias"
              min="1"
              max="365"
              value={interval}
              onChange={(e) => setInterval(e.target.value)}
            />
            <span>dias</span>
          </label>
          {!intervalValid && <small className="field-error">Use um número de 1 a 365.</small>}
          <small>
            Esse prazo define quem aparece em “Clientes sumidos” e o retorno sugerido na ficha.
          </small>
        </section>
        <section className="panel message-settings">
          <div className="panel-header">
            <h2>
              <Bot size={21} /> Mensagens automáticas
            </h2>
            <span>Prévia</span>
          </div>
          <p className="panel-description">
            É assim que o tutor recebe no WhatsApp. Os valores acompanham seus ajustes.
          </p>
          <div className="preview-list">
            {previews.map((p) => (
              <article key={p.title}>
                <h3>
                  <p.icon size={17} /> {p.title}
                </h3>
                <div className="preview-bubble">
                  <span>
                    <Bot size={15} /> PetZap
                  </span>
                  <p>{p.text}</p>
                  <small>{p.time}</small>
                </div>
              </article>
            ))}
          </div>
          <p className="simulation-note">Exemplo fictício. Nenhuma mensagem real é enviada.</p>
        </section>
      </div>
      {dirty && (
        <div className="save-bar">
          <button className="button-outline" onClick={discard}>
            <RotateCcw size={17} /> Desfazer
          </button>
          <button className="button-primary" onClick={save}>
            <Save size={17} /> Salvar ajustes
          </button>
        </div>
      )}
    </AppShell>
  );
}

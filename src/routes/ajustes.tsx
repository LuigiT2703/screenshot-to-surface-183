import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Settings2, Clock3, Bot, Save, MessageCircle, BellRing, PawPrint } from "lucide-react";
import { AppShell, PageHeading, useDemo } from "../components/petzap";
import { services } from "../lib/petzap-demo";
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
function Ajustes() {
  const { prices, setPrices, interval, setInterval, hours, setHours, setNotification } = useDemo();
  const [preview, setPreview] = useState("lembrete");
  return (
    <AppShell>
      <PageHeading
        eyebrow="DO SEU JEITO"
        title="Seu cuidado, suas regras."
        description="Deixe o PetZap com a cara do seu banho e tosa."
        action={
          <button
            className="button-primary"
            onClick={() =>
              setNotification(
                "Ajustes salvos nesta demonstração. Ao atualizar a página, os dados serão reiniciados.",
              )
            }
          >
            <Save size={18} /> Salvar ajustes
          </button>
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
                  {["P", "M", "G", "GG"].map((s) => (
                    <th key={s}>Porte {s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {services.map((s, i) => (
                  <tr key={s}>
                    <th>{s}</th>
                    {(prices[i] ?? []).map((price, j) => (
                      <td key={j}>
                        <input
                          type="number"
                          min="0"
                          step="5"
                          aria-label={`${s} porte ${["P", "M", "G", "GG"][j]}`}
                          value={price}
                          onChange={(e) =>
                            setPrices((prev) =>
                              prev.map((row, ri) =>
                                ri === i
                                  ? row.map((p, pi) =>
                                      pi === j ? Math.max(0, Number(e.target.value)) : p,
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
          <p className="panel-description">Quando os pets podem chegar para o cuidado.</p>
          {[
            "Domingo",
            "Segunda-feira",
            "Terça-feira",
            "Quarta-feira",
            "Quinta-feira",
            "Sexta-feira",
            "Sábado",
          ].map((day, i) => (
            <label className="hour-row" key={day}>
              <span>{day}</span>
              <input
                aria-label={`Horário de ${day}`}
                value={hours[i] ?? ""}
                onChange={(e) =>
                  setHours((prev) => prev.map((h, j) => (j === i ? e.target.value : h)))
                }
              />
            </label>
          ))}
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
          <label className="interval-field">
            <input
              type="number"
              aria-label="Intervalo padrão de retorno"
              min="1"
              max="365"
              value={interval}
              onChange={(e) => setInterval(Math.max(1, Math.min(365, Number(e.target.value))))}
            />
            <span>dias</span>
          </label>
          <small>Esse prazo define quais pets aparecem em “Clientes sumidos”.</small>
        </section>
        <section className="panel message-settings">
          <div className="panel-header">
            <h2>
              <Bot size={21} /> Mensagens automáticas
            </h2>
            <span>Pré-visualização</span>
          </div>
          <div className="message-tabs">
            {[
              { id: "lembrete", label: "24h antes" },
              { id: "pronto", label: "Pet pronto" },
              { id: "retorno", label: "Retorno" },
            ].map((t) => (
              <button
                key={t.id}
                className={preview === t.id ? "selected" : ""}
                onClick={() => setPreview(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="preview-bubble">
            <span>
              <Bot size={15} /> PetZap
            </span>
            <p>
              {preview === "lembrete"
                ? "Oi, Ana! Passando para lembrar que o banho da Mel é amanhã, às 10h. Podemos confirmar?"
                : preview === "pronto"
                  ? "A Mel já está prontinha! Pode vir buscar. Ela está cheirosa e esperando por você."
                  : `Oi, Ana! Já faz ${interval} dias desde o último banho da Mel. Que tal deixar o próximo cuidado marcado? Temos horários esta semana!`}
            </p>
            <small>10:00</small>
          </div>
          <p className="simulation-note">Exemplo fictício. Nenhuma mensagem real é enviada.</p>
        </section>
      </div>
    </AppShell>
  );
}

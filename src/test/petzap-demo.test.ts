import { describe, expect, it } from "vitest";

import {
  addDays,
  availableTimes,
  daySlots,
  defaultHours,
  demoDate,
  initialAppointments,
  pets,
  readyMessage,
  weekDays,
  type Appointment,
} from "@/lib/petzap-demo";

describe("datas da agenda", () => {
  it("soma dias atravessando o mês", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  it("monta a semana de domingo a sábado", () => {
    expect(weekDays("2026-12-16")).toEqual([
      "2026-12-13",
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
    ]);
  });
});

describe("horários livres", () => {
  it("segue o expediente: seg–sex 9h–18h, sáb 9h–14h, domingo fechado", () => {
    expect(daySlots("2026-12-14").at(0)).toBe("09:00");
    expect(daySlots("2026-12-14").at(-1)).toBe("17:30");
    expect(daySlots("2026-12-19").at(-1)).toBe("13:30");
    expect(daySlots("2026-12-13")).toEqual([]);
  });

  it("tira horários ocupados, mas libera cancelados e faltas", () => {
    const base: Omit<Appointment, "status"> = {
      id: 1,
      petId: 1,
      date: "2026-12-15",
      time: "10:00",
      service: "Banho",
      bot: false,
    };
    expect(availableTimes([{ ...base, status: "Agendado" }], base.date)).not.toContain("10:00");
    expect(availableTimes([{ ...base, status: "Cancelado" }], base.date)).toContain("10:00");
    expect(availableTimes([{ ...base, status: "Faltou" }], base.date)).toContain("10:00");
  });

  it("respeita horários editados nos ajustes", () => {
    const hours = defaultHours.map((h) => ({ ...h }));
    hours[1] = { open: true, start: "10:00", end: "12:00" };
    expect(availableTimes([], "2026-12-14", hours)).toEqual(["10:00", "10:30", "11:00", "11:30"]);
  });
});

describe("dados de exemplo", () => {
  it("só marca pets dentro do expediente e sem conflito de horário", () => {
    const list = initialAppointments();
    const keys = list.map((a) => `${a.date} ${a.time}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const a of list) expect(daySlots(a.date)).toContain(a.time);
    expect(list.some((a) => a.date === demoDate)).toBe(true);
  });
});

describe("mensagem de pet pronto", () => {
  it("usa o nome do pet e concorda com o gênero", () => {
    const mel = pets.find((p) => p.name === "Mel")!;
    const thor = pets.find((p) => p.name === "Thor")!;
    expect(readyMessage(mel)).toBe("Mensagem enviada pro tutor: Mel já está prontinha!");
    expect(readyMessage(thor)).toBe("Mensagem enviada pro tutor: Thor já está prontinho!");
  });
});

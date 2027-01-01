import { describe, expect, it } from "vitest";
import { publishedDeadline } from "./deadline-catalog";
import {
  buildOpeningNotices,
  comunicadoNotice,
  deadlineNotice,
  dueDeadlineReminders,
  remindAtFromClock,
} from "./opening-notices";

const comunicado = {
  id: "2026-12-30-pilula-proa",
  publishedAt: "2026-12-30T13:06:00.000Z",
  date: "2026-12-30",
  kind: "imagem" as const,
  title: "Movimento PROA: Ano novo, novas atitudes e o mesmo compromisso com a vida",
  text: "A chegada de um novo ano é uma oportunidade de renovar atitudes.",
};

describe("opening notices", () => {
  it("mostra comunicado novo com a regra da unidade e o caminho para abrir", () => {
    const notice = comunicadoNotice(comunicado);
    expect(notice.title).toContain("Movimento PROA");
    expect(notice.rule).toMatch(/Regra da unidade/);
    expect(notice.href).toBe("/comunicados");
    expect(notice.openLabel).toBe("Abrir em Comunicado");
  });

  it("avisa o prazo marcado com a regra publicada e sem inventar data", () => {
    const item = publishedDeadline("monthly-ssma-report");
    expect(item).toBeTruthy();
    const notice = deadlineNotice(item!, "07:30");
    expect(notice.body).toContain("Entrega mensal até o 5º dia útil.");
    expect(notice.rule).toContain("Mensal · até o 5º dia útil");
    expect(notice.rule).toMatch(/não cria data/);
    expect(notice.rule).not.toMatch(/\d{2}\/\d{2}\/\d{4}/);
    expect(notice.href).toBe("/prazos");
  });

  it("só dispara o lembrete no horário combinado e ignora o que ainda não chegou", () => {
    const now = new Date("2027-01-01T10:00:00");
    const due = dueDeadlineReminders([
      { id: "monthly-ssma-report", clock: "09:00", remindAt: "2027-01-01T09:00:00.000Z" },
      { id: "incident-24h", clock: "18:00", remindAt: "2027-01-01T21:00:00.000Z" },
      { id: "docs-before-activity", clock: "08:00", remindAt: "2027-01-01T08:00:00.000Z", acknowledgedAt: "2027-01-01T08:05:00.000Z" },
    ], now);
    expect(due.map((item) => item.id)).toEqual(["monthly-ssma-report"]);
  });

  it("junta comunicado novo e prazo vencido sem pedir para caçar a página", () => {
    const notices = buildOpeningNotices({
      comunicados: [comunicado],
      unreadIds: [comunicado.id],
      dismissedIds: [],
      reminders: [{ id: "monthly-ssma-report", clock: "07:00", remindAt: "2027-01-01T07:00:00.000Z" }],
      now: new Date("2027-01-01T08:00:00"),
    });
    expect(notices.map((item) => item.kind)).toEqual(["comunicado", "prazo"]);
    expect(notices[1]?.openLabel).toBe("Abrir em Prazos");
  });

  it("agenda o horário combinado para o mesmo dia ou para o dia seguinte", () => {
    const now = new Date("2027-01-01T10:15:00");
    expect(new Date(remindAtFromClock("10:15", now)).getHours()).toBe(10);
    expect(new Date(remindAtFromClock("09:00", now)).getDate()).toBe(2);
  });
});

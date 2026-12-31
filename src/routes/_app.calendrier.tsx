import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Heart } from "lucide-react";
import { calendarDays, dateLabel, today, yearChoices, type Memory } from "@/lib/memories";
import { useSpace } from "@/components/memory-space";
import { NewMemoryDialog, MemoryDetail } from "@/components/memory-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
export const Route = createFileRoute("/_app/calendrier")({
  validateSearch: (s: Record<string, unknown>): { year?: number; month?: number } => ({
    ...(Number.isFinite(Number(s["year"])) ? { year: Number(s["year"]) } : {}),
    ...(Number.isFinite(Number(s["month"])) ? { month: Number(s["month"]) } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Mon calendrier — my M" },
      {
        name: "description",
        content: "Un calendrier personnalisé pour retrouver chaque souvenir à sa date.",
      },
      { property: "og:title", content: "Mon calendrier — my M" },
      { property: "og:description", content: "Le fil de votre année, un souvenir à la fois." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Calendar,
});
function Calendar() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const year = Math.max(1900, Math.min(2100, s.year ?? new Date().getFullYear()));
  const month = Math.max(0, Math.min(11, s.month ?? new Date().getMonth()));
  const { memories } = useSpace();
  const [open, setOpen] = useState(false);
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const [picked, setDate] = useState("");
  const date = picked.startsWith(prefix)
    ? picked
    : today().startsWith(prefix)
      ? today()
      : `${prefix}-01`;
  const [detail, setDetail] = useState<Memory | null>(null);
  function shift(direction: number) {
    const next = new Date(year, month + direction, 1);
    void navigate({ to: ".", search: { year: next.getFullYear(), month: next.getMonth() } });
  }
  const label = new Date(year, month, 1).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });
  const selected = memories.filter((m) => m.memory_date === date);
  return (
    <>
      <header className="page-heading">
        <div>
          <div className="eyebrow">UN JOUR, UN SOUVENIR</div>
          <h1>
            Le fil de votre année. <span className="heading-spark">✳</span>
          </h1>
          <p>Les jours passent. Ici, ceux qui comptent laissent une trace.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={16} />
          Ajouter un souvenir
        </Button>
      </header>
      <section className="calendar-quote">
        <Heart size={28} />
        <span className="chalk">On ne se souvient pas des jours, on se souvient des moments.</span>
      </section>
      <section className="full-calendar">
        <div className="full-calendar-heading">
          <div className="calendar-month">
            <button aria-label="Mois précédent" onClick={() => shift(-1)}>
              <ChevronLeft />
            </button>
            <h2>{label}</h2>
            <button aria-label="Mois suivant" onClick={() => shift(1)}>
              <ChevronRight />
            </button>
          </div>
          <Select
            value={String(year)}
            onValueChange={(v) => void navigate({ to: ".", search: { year: Number(v), month } })}
          >
            <SelectTrigger className="year-select" aria-label="Année du calendrier">
              <CalendarDays size={16} />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {yearChoices(
                year,
                memories.map((m) => m.memory_date),
              ).map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="full-calendar-grid">
          {["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"].map((d) => (
            <div key={d} className="weekday">
              {d}
            </div>
          ))}
          {calendarDays(year, month).map((day, i) => {
            const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const items = memories.filter((m) => m.memory_date === key);
            return day ? (
              <button
                key={i}
                className={`calendar-day ${date === key ? "day-selected" : ""}`}
                aria-label={`${day} ${label}${items.length ? `, ${items.length} souvenir` : ""}`}
                onClick={() => setDate(key)}
              >
                <span>{day}</span>
                {items.map((m) => (
                  <span className="calendar-memory" key={m.id}>
                    {m.image && <img src={m.image} alt="" loading="lazy" />}
                    <span>{m.title}</span>
                  </span>
                ))}
              </button>
            ) : (
              <div key={i} className="calendar-blank" />
            );
          })}
        </div>
      </section>
      <section className="selected-day">
        <h2>{dateLabel(date)}</h2>
        {selected.length ? (
          selected.map((m) => (
            <button className="day-memory" key={m.id} onClick={() => setDetail(m)}>
              {m.image && <img src={m.image} alt="" />}
              <div>
                <strong>{m.title}</strong>
                <p>{m.description}</p>
              </div>
              <ChevronRight />
            </button>
          ))
        ) : (
          <p>Une page blanche pour un moment qui vous ressemble.</p>
        )}
        <Button variant="outline" onClick={() => setOpen(true)}>
          <Plus size={16} />
          Ajouter un souvenir à cette date
        </Button>
      </section>
      <NewMemoryDialog key={date} open={open} onOpenChange={setOpen} date={date} />
      <MemoryDetail
        memory={detail ? (memories.find((m) => m.id === detail.id) ?? detail) : null}
        onClose={() => setDetail(null)}
      />
    </>
  );
}

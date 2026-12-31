import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  Plus,
  Heart,
  CalendarDays,
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  BookOpen,
  Mail,
  ArrowUpRight,
} from "lucide-react";
import { useSpace } from "./memory-space";
import { NewMemoryDialog, MemoryDetail } from "./memory-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  categories,
  dateLabel,
  filterMemories,
  calendarDays,
  photos,
  yearChoices,
  defaultYear,
  type Memory,
} from "@/lib/memories";
export function Journal({
  q,
  category,
  year: chosenYear,
  setFilters,
}: {
  q: string;
  category: string;
  year: number | undefined;
  setFilters: (v: { q?: string; category?: string; year?: number }) => void;
}) {
  const { memories, loading } = useSpace();
  const year = chosenYear ?? defaultYear(memories.map((m) => m.memory_date));
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<Memory | null>(null);
  const [list, setList] = useState(false);
  const filtered = filterMemories(memories, year, category, q);
  const yearMemories = filterMemories(memories, year);
  return (
    <>
      <header className="page-heading">
        <div>
          <div className="eyebrow">VOTRE CARNET DE VIE</div>
          <h1>
            Les belles choses restent.{" "}
            <span className="heading-spark">✳</span>
          </h1>
          <p>Un endroit pour garder les petits et les grands moments de votre année.</p>
        </div>
        <Select value={String(year)} onValueChange={(v) => setFilters({ year: Number(v) })}>
          <SelectTrigger className="year-select" aria-label="Année des souvenirs">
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
      </header>
        <section className="hero-board">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span /> CHAQUE INSTANT A SON HISTOIRE
            </div>
            <h2 className="chalk">
              La vie est faite
              <br />
              de petits <span>moments.</span>
            </h2>
            <p>
              Un voyage, un fou rire, un dimanche en famille…
              <br />
              Ne laissez pas ces souvenirs s’envoler.
            </p>
            <Button className="hero-button" onClick={() => setOpen(true)}>
              <Plus size={17} />
              Ajouter un souvenir
            </Button>
            <span className="hero-handwritten chalk">
              et si on gardait tout ça ? <span>↗</span>
            </span>
          </div>
          <div className="hero-scrapbook" aria-hidden="true">
            <span className="chalk drawn-star">✧</span>
            <div className="hero-polaroid back">
              <img src={photos.beach} alt="" fetchPriority="high" />
              <span className="chalk">les pieds dans l’eau</span>
            </div>
            <div className="hero-polaroid front">
              <span className="tape" />
              <img src={photos.alps} alt="" fetchPriority="high" />
              <span className="chalk">les jours heureux ♡</span>
            </div>
            <span className="chalk drawn-heart">♡</span>
            <span className="scrapbook-caption chalk">
              les souvenirs
              <br />
              font du bien.
            </span>
          </div>
        </section>
      <div className="stats-row">
        <Stat
          icon={<BookOpen size={21} />}
          number={yearMemories.length}
          label="souvenirs à chérir"
          note="Des moments, pas des chiffres."
        />
        <Stat
          icon={<Heart size={21} />}
          number={yearMemories.filter((m) => m.favorite).length}
          label="coups de cœur"
          note="À revivre encore et encore."
        />
        <Stat
          icon={<CalendarDays size={21} />}
          number={new Set(yearMemories.map((m) => m.memory_date.slice(5, 7))).size}
          label="mois remplis de vie"
          note="Votre année prend forme."
        />
      </div>
      <section className="journal-section">
        <div className="section-heading">
          <div>
            <h2>
              Votre collection de souvenirs{" "}
              <span className="chalk">♡</span>
            </h2>
            <p>Vos moments à vous, à retrouver quand vous voulez.</p>
          </div>
          <Button className="small-add" variant="outline" onClick={() => setOpen(true)}>
            <Plus size={16} />
            Nouveau souvenir
          </Button>
        </div>
        <div className="collection-tools">
          <div className="category-tabs" role="group" aria-label="Catégories de souvenirs">
            {categories.map((c) => (
              <button
                key={c}
                className={category === c ? "selected" : ""}
                onClick={() => setFilters({ category: c })}
              >
                {c === "Tous les souvenirs" ? "Tous" : c}
              </button>
            ))}
          </div>
          <div className="search-controls">
            <div className="search-field">
              <Search size={16} />
              <input
                aria-label="Rechercher un souvenir"
                value={q}
                onChange={(e) => setFilters({ q: e.target.value })}
                placeholder="Un souvenir…"
              />
            </div>
            <button
              className="view-button"
              aria-label={list ? "Afficher en grille" : "Afficher en liste"}
              onClick={() => setList(!list)}
            >
              {list ? <LayoutGrid size={18} /> : <BookOpen size={18} />}
            </button>
          </div>
        </div>
        {loading ? (
          <div className="empty-state">Vos souvenirs arrivent…</div>
        ) : filtered.length ? (
          <div className={`memories-grid ${list ? "list-view" : ""}`}>
            {filtered.map((m) => (
              <MemoryCard key={m.id} memory={m} onOpen={() => setDetail(m)} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <BookOpen size={30} />
            <h3>
              {q ? "Aucun souvenir ne correspond" : "Votre histoire commence ici"}
            </h3>
            <p>
              {q
                ? "Essayez un autre mot ou une autre catégorie."
                : "Un petit moment suffit pour commencer votre collection."}
            </p>
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} />
              Ajouter un souvenir
            </Button>
          </div>
        )}
      </section>
      <div className="bottom-panels">
        <MiniCalendar year={year} />
        <section className="greeting-promo">
          <div>
            <div className="eyebrow">UN PEU D’AMOUR, SUR DU PAPIER</div>
            <h3 className="chalk">
              Les beaux souvenirs
              <br />
              se partagent aussi.
            </h3>
            <p>
              Transformez vos mots en une carte de vœux
              <br />
              qui ne ressemble qu’à vous.
            </p>
            <Link to="/cartes" className="text-link">
              Créer ma carte <ArrowRight size={16} />
            </Link>
          </div>
          <div className="mini-greeting" aria-hidden="true">
            <span className="chalk">pour toi ♡</span>
            <Mail size={38} />
            <span className="chalk">de tout cœur</span>
          </div>
        </section>
      </div>
      <NewMemoryDialog open={open} onOpenChange={setOpen} />
      <MemoryDetail
        memory={detail ? (memories.find((m) => m.id === detail.id) ?? detail) : null}
        onClose={() => setDetail(null)}
      />
    </>
  );
}
function Stat({
  icon,
  number,
  label,
  note,
}: {
  icon: React.ReactNode;
  number: number;
  label: string;
  note: string;
}) {
  return (
    <div className="stat">
      <span className="stat-icon">{icon}</span>
      <div>
        <strong>
          {number} <span>{label}</span>
        </strong>
        <p>{note}</p>
      </div>
    </div>
  );
}
export function MemoryCard({ memory: m, onOpen }: { memory: Memory; onOpen: () => void }) {
  const { toggleFavorite } = useSpace();
  return (
    <article className="memory-card">
      <div className={`memory-image ${!m.image ? "no-photo" : ""}`}>
        <button className="image-open" onClick={onOpen} aria-label={`Ouvrir ${m.title}`}>
          {m.image ? (
            <img src={m.image} alt={m.title} loading="lazy" />
          ) : (
            <span className="chalk">
              {m.title}
              <span>✧</span>
            </span>
          )}
        </button>
        <span
          className={`category-badge category-${m.category === "Voyages" ? "travel" : m.category === "En famille" ? "family" : "friends"}`}
        >
          {m.category}
        </span>
        <button
          className={`favorite-button ${m.favorite ? "is-favorite" : ""}`}
          aria-label={`${m.favorite ? "Retirer" : "Ajouter"} ${m.title} ${m.favorite ? "des" : "aux"} favoris`}
          aria-pressed={m.favorite}
          onClick={() => void toggleFavorite(m)}
        >
          <Heart size={17} />
        </button>
      </div>
      <div className="memory-card-copy">
        <span className="memory-date">
          <CalendarDays size={12} />
          {dateLabel(m.memory_date)}
        </span>
        <button onClick={onOpen} className="memory-title">
          {m.title}
        </button>
        <p>{m.description || "Un moment précieux à garder."}</p>
        <div className="memory-card-foot">
          <span className="chalk">un petit morceau de vie</span>
          <button aria-label={`Lire ${m.title}`} onClick={onOpen}>
            <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
    </article>
  );
}
function MiniCalendar({ year }: { year: number }) {
  const [month, setMonth] = useState(new Date().getMonth());
  const { memories } = useSpace();
  const label = new Date(year, month, 1).toLocaleDateString("fr-FR", { month: "long" });
  return (
    <section className="mini-calendar">
      <div className="mini-calendar-heading">
        <h3>Le fil de votre année</h3>
        <Link to="/calendrier" aria-label="Ouvrir mon calendrier">
          <ArrowUpRight size={18} />
        </Link>
      </div>
      <div className="calendar-month">
        <button
          aria-label="Mois précédent"
          disabled={month === 0}
          onClick={() => setMonth((m) => m - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        <strong>
          {label} {year}
        </strong>
        <button
          aria-label="Mois suivant"
          disabled={month === 11}
          onClick={() => setMonth((m) => m + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="mini-calendar-grid">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
          <span className="weekday" key={i}>
            {d}
          </span>
        ))}
        {calendarDays(year, month).map((day, i) => (
          <span
            className={
              day &&
              memories.some(
                (m) =>
                  m.memory_date ===
                  `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
              )
                ? "has-memory"
                : ""
            }
            key={i}
          >
            {day}
          </span>
        ))}
      </div>
      <p>
        <span /> Un jour, un souvenir.
      </p>
    </section>
  );
}

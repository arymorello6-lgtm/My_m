import { Link } from "@tanstack/react-router";
import { Heart, Search } from "lucide-react";
import { useState } from "react";
import { categories, filterFavorites, type Memory } from "@/lib/memories";
import { MemoryCard } from "./journal";
import { MemoryDetail } from "./memory-dialog";
import { useSpace } from "./memory-space";

export function Favorites({
  q,
  category,
  setFilters,
}: {
  q: string;
  category: string;
  setFilters: (v: { q?: string; category?: string }) => void;
}) {
  const { memories, loading } = useSpace();
  const [detail, setDetail] = useState<Memory | null>(null);
  const favorites = memories.filter((m) => m.favorite);
  const shown = filterFavorites(favorites, category, q);
  return (
    <>
      <header className="favorites-banner">
        <Heart size={40} />
        <div>
          <h1 className="chalk">Mes coups de cœur</h1>
          <p>
            {favorites.length} souvenir{favorites.length > 1 ? "s" : ""} que vous aimez un peu plus
            fort, toutes années confondues.
          </p>
        </div>
      </header>
      {favorites.length > 0 && (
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
                aria-label="Rechercher un favori"
                value={q}
                onChange={(e) => setFilters({ q: e.target.value })}
                placeholder="Un favori…"
              />
            </div>
          </div>
        </div>
      )}
      {loading ? (
        <div className="empty-state">Vos coups de cœur arrivent…</div>
      ) : shown.length ? (
        <div className="memories-grid">
          {shown.map((m) => (
            <MemoryCard key={m.id} memory={m} onOpen={() => setDetail(m)} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Heart size={30} />
          <h3>{favorites.length ? "Aucun favori ne correspond" : "Pas encore de coup de cœur"}</h3>
          <p>
            {favorites.length
              ? "Essayez un autre mot ou une autre catégorie."
              : "Touchez le cœur d’un souvenir pour le retrouver ici."}
          </p>
          {!favorites.length && (
            <Link to="/souvenirs" className="text-link">
              Voir mes souvenirs
            </Link>
          )}
        </div>
      )}
      <MemoryDetail
        memory={detail ? (memories.find((m) => m.id === detail.id) ?? detail) : null}
        onClose={() => setDetail(null)}
      />
    </>
  );
}

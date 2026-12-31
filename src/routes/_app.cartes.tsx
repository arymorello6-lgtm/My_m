import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, type ChangeEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Sparkles, Save, FileDown, ImageDown, Mail, FilePlus, Trash2 } from "lucide-react";
import { GreetingCard } from "@/components/greeting-card";
import { CARD_LAYOUTS, toCardLayout, type CardLayout } from "@/lib/cards";
import { preparePhoto } from "@/lib/photo";
import { useSpace } from "@/components/memory-space";
import { createCard, destroyCard, editCard, getCards } from "@/lib/journal.functions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { downloadCardImage, downloadCardPdf } from "@/lib/card-export";
import { wishedYear } from "@/lib/memories";
export const Route = createFileRoute("/_app/cartes")({
  head: () => ({
    meta: [
      { title: "Mes cartes de vœux — my M" },
      {
        name: "description",
        content:
          "Créez une carte de vœux personnalisée avec vos mots, votre signature et vos couleurs.",
      },
      { property: "og:title", content: "Mes cartes de vœux — my M" },
      { property: "og:description", content: "Un peu de vous, à offrir aux gens qui comptent." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Cards,
});
const DEFAULT_HEADLINE = "Une belle\nnouvelle année";
const defaultHighlight = () => String(wishedYear());
function Cards() {
  const { user } = useSpace();
  const client = useQueryClient();
  const [recipient, setRecipient] = useState("À ceux qui comptent");
  const [message, setMessage] = useState(
    "Une nouvelle année, mille petits bonheurs à inventer.\n\nQue les jours à venir soient remplis de rires, de douceur et de moments à garder précieusement.",
  );
  const [signature, setSignature] = useState("Avec tout mon amour");
  const [theme, setTheme] = useState("violet");
  const [busy, setBusy] = useState(false);
  const [headline, setHeadline] = useState(DEFAULT_HEADLINE);
  const [highlight, setHighlight] = useState(defaultHighlight);
  const [editing, setEditing] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [exporting, setExporting] = useState(false);
  const preview = useRef<HTMLElement>(null);
  const [layout, setLayout] = useState<CardLayout>("classique");
  // Une adresse « data: » est une photo pas encore envoyée ; sinon elle vient de la base.
  const [photo, setPhoto] = useState<string | null>(null);
  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      setPhoto(`data:image/jpeg;base64,${await preparePhoto(file)}`);
    } catch {
      toast.error("Cette photo est illisible. Essayez un fichier JPEG ou PNG.");
    }
    input.value = "";
  }
  const cards = useQuery({ queryKey: ["cards", user.id], queryFn: () => getCards() });
  async function save() {
    if (!message.trim()) {
      toast.error("Ajoutez un petit mot à votre carte.");
      return;
    }
    setBusy(true);
    const data = {
      recipient,
      message,
      signature,
      theme: theme as "violet" | "rose" | "sage",
      headline,
      highlight,
      layout,
      ...(photo === null
        ? { photo: null }
        : photo.startsWith("data:")
          ? { photo: photo.slice(photo.indexOf(",") + 1) }
          : {}),
    };
    try {
      if (editing) await editCard({ data: { ...data, id: Number(editing) } });
      else setEditing(await createCard({ data }));
      await client.invalidateQueries({ queryKey: ["cards"] });
      toast.success(
        editing ? "Vos modifications sont enregistrées." : "Votre carte est gardée précieusement !",
      );
    } catch {
      toast.error("La carte n’a pas pu être enregistrée.");
    } finally {
      setBusy(false);
    }
  }
  async function exportCard(format: "pdf" | "image") {
    if (!preview.current) return;
    setExporting(true);
    try {
      await (format === "pdf" ? downloadCardPdf : downloadCardImage)(preview.current);
    } catch (error) {
      console.error(error);
      toast.error("La carte n’a pas pu être exportée. Réessayez.");
    } finally {
      setExporting(false);
    }
  }
  async function removeCard() {
    if (!editing) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    try {
      await destroyCard({ data: { id: Number(editing) } });
      startNew();
      await client.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Carte supprimée.");
    } catch {
      toast.error("La suppression a échoué.");
    } finally {
      setBusy(false);
    }
  }
  function startNew() {
    setEditing(null);
    setConfirmDelete(false);
    setRecipient("");
    setMessage("");
    setSignature("");
    setHeadline(DEFAULT_HEADLINE);
    setHighlight(defaultHighlight());
    setLayout("classique");
    setPhoto(null);
  }
  return (
    <>
      <header className="page-heading">
        <div>
          <div className="eyebrow">DES MOTS À OFFRIR</div>
          <h1>
            Un peu de vous, pour eux. <span className="heading-spark">✳</span>
          </h1>
          <p>Créez une carte de vœux aussi unique que les personnes qui la recevront.</p>
        </div>
        <Mail className="text-primary" size={32} />
      </header>
      <div className="card-editor">
        <section className="card-form">
          <h2>Votre carte, vos mots</h2>
          <p>Les plus beaux messages viennent du cœur.</p>
          <div className="stack-form">
            <label>Le modèle</label>
            <div className="theme-options" role="group" aria-label="Modèle de carte">
              {CARD_LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={`theme-option ${layout === l.id ? "theme-selected" : ""}`}
                  onClick={() => setLayout(l.id)}
                  aria-pressed={layout === l.id}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <label>
              Une photo (facultatif)
              <input
                aria-label="Photo de la carte"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void choosePhoto(e)}
              />
            </label>
            {photo && (
              <Button variant="ghost" onClick={() => setPhoto(null)}>
                <Trash2 size={16} />
                Retirer la photo
              </Button>
            )}
            <label>
              À qui pensez-vous ?
              <input
                aria-label="Destinataire"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                maxLength={120}
              />
            </label>
            <label>
              Votre vœu
              <textarea
                aria-label="Vœu"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                rows={2}
                maxLength={80}
              />
            </label>
            <label>
              En grand (année, âge, prénom…)
              <input
                aria-label="En grand"
                value={highlight}
                onChange={(e) => setHighlight(e.target.value)}
                maxLength={20}
              />
            </label>
            <label>
              Votre message
              <textarea
                aria-label="Message de la carte"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={7}
                maxLength={1500}
              />
            </label>
            <label>
              Votre signature
              <input
                aria-label="Signature"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                maxLength={100}
              />
            </label>
            <label>L’ambiance de votre carte</label>
            <div className="theme-options">
              {[
                { id: "violet", label: "Violet rêveur" },
                { id: "rose", label: "Rose tendre" },
                { id: "sage", label: "Vert doux" },
              ].map((t) => (
                <button
                  key={t.id}
                  className={`theme-option theme-${t.id} ${theme === t.id ? "theme-selected" : ""}`}
                  onClick={() => setTheme(t.id)}
                  aria-label={t.label}
                  aria-pressed={theme === t.id}
                >
                  <span />
                  {t.label}
                </button>
              ))}
            </div>
            <Button disabled={busy} onClick={() => void save()}>
              <Save size={16} />
              {busy
                ? "Enregistrement…"
                : editing
                  ? "Enregistrer les modifications"
                  : "Enregistrer ma carte"}
            </Button>
            {editing && (
              <Button variant="outline" onClick={startNew}>
                <FilePlus size={16} />
                Nouvelle carte
              </Button>
            )}
            {editing && (
              <Button variant="ghost" disabled={busy} onClick={() => void removeCard()}>
                <Trash2 size={16} />
                {confirmDelete ? "Confirmer la suppression" : "Supprimer cette carte"}
              </Button>
            )}
            <Button variant="outline" disabled={exporting} onClick={() => void exportCard("pdf")}>
              <FileDown size={16} />
              {exporting ? "Export en cours…" : "Enregistrer en PDF"}
            </Button>
            <Button variant="outline" disabled={exporting} onClick={() => void exportCard("image")}>
              <ImageDown size={16} />
              Enregistrer en image
            </Button>
          </div>
        </section>
        <section className="card-preview-area">
          <div className="preview-label">
            <Sparkles size={15} /> L’APERÇU DE VOTRE PETITE ATTENTION
          </div>
          <GreetingCard
            ref={preview}
            {...{ layout, theme, recipient, headline, highlight, message, signature, photo }}
          />
          <p className="preview-caption chalk">Une carte faite avec le cœur. ♡</p>
        </section>
      </div>
      <section className="saved-cards">
        <h2>Mes cartes gardées précieusement</h2>
        {cards.isPending ? (
          <p>Vos cartes arrivent…</p>
        ) : cards.error ? (
          <p>
            Impossible de charger vos cartes.{" "}
            <button className="text-link" onClick={() => void cards.refetch()}>
              Réessayer
            </button>
          </p>
        ) : !cards.data?.length ? (
          <p>Votre première carte n’attend que vos mots.</p>
        ) : (
          <div className="saved-cards-grid">
            {cards.data.map((c) => (
              <button
                key={c.id}
                className={`saved-card theme-${c.theme}`}
                onClick={() => {
                  setConfirmDelete(false);
                  setEditing(c.id);
                  setHeadline(c.headline || DEFAULT_HEADLINE);
                  setHighlight(c.headline ? c.highlight : defaultHighlight());
                  setRecipient(c.recipient);
                  setMessage(c.message);
                  setSignature(c.signature);
                  setTheme(c.theme);
                  setLayout(toCardLayout(c.layout));
                  setPhoto(c.photo);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <Mail size={23} />
                <strong>{c.recipient || "Ma carte de vœux"}</strong>
                <span>{new Date(c.created_at).toLocaleDateString("fr-FR")}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

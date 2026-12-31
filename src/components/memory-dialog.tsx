import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Heart, CalendarDays, Trash2, Pencil } from "lucide-react";
import { categories, dateLabel, today, type Memory } from "@/lib/memories";
import { useSpace, type NewMemory } from "./memory-space";
import { preparePhoto } from "@/lib/photo";
import { toast } from "sonner";
export function NewMemoryDialog({
  open,
  onOpenChange,
  date,
  memory,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  date?: string;
  memory?: Memory;
}) {
  const { addMemory, updateMemory } = useSpace();
  const [category, setCategory] = useState<NewMemory["category"]>(
    (memory?.category as NewMemory["category"] | undefined) ?? "Petits bonheurs",
  );
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const file = form.get("photo");
      let photo: string | undefined;
      if (file instanceof File && file.size) {
        try {
          photo = await preparePhoto(file);
        } catch {
          toast.error("Cette photo est illisible. Essayez un fichier JPEG ou PNG.");
          return;
        }
      }
      const values = {
        title: String(form.get("title")).trim(),
        memory_date: String(form.get("date")),
        description: String(form.get("description")).trim(),
        category,
      };
      const saved = memory
        ? await updateMemory(memory.id, {
            ...values,
            ...(photo ? { photo } : form.get("removePhoto") ? { photo: null } : {}),
          })
        : await addMemory({ ...values, ...(photo ? { photo } : {}) });
      if (saved) onOpenChange(false);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="form-dialog">
        <DialogTitle className="text-2xl">
          {memory ? "Modifier ce souvenir" : "Un moment à garder"}{" "}
          <span className="text-primary">♡</span>
        </DialogTitle>
        <DialogDescription>
          Grand bonheur ou petit détail, racontez ce qui a compté.
        </DialogDescription>
        <form className="stack-form" onSubmit={(e) => void save(e)}>
          <label>
            Le titre de mon souvenir
            <input
              name="title"
              defaultValue={memory?.title}
              required
              maxLength={120}
              placeholder="Cette journée où…"
            />
          </label>
          <label>
            La date
            <input
              name="date"
              type="date"
              defaultValue={memory?.memory_date ?? date ?? today()}
              required
            />
          </label>
          <label>
            Mon histoire
            <textarea
              name="description"
              defaultValue={memory?.description}
              rows={4}
              maxLength={5000}
              placeholder="Les lieux, les gens, les émotions…"
            />
          </label>
          <label>
            Une photo (facultatif)
            <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
          </label>
          {memory?.image && (
            <label className="inline-check">
              <input name="removePhoto" type="checkbox" />
              Retirer la photo actuelle
            </label>
          )}
          <label>Catégorie</label>
          <Select value={category} onValueChange={(v) => setCategory(v as NewMemory["category"])}>
            <SelectTrigger aria-label="Catégorie du souvenir">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.slice(1).map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button disabled={busy} type="submit">
            {busy
              ? "Enregistrement…"
              : memory
                ? "Enregistrer les modifications"
                : "Garder ce souvenir"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function MemoryDetail({ memory, onClose }: { memory: Memory | null; onClose: () => void }) {
  const { toggleFavorite, removeMemory } = useSpace();
  const [confirm, setConfirm] = useState(false);
  const [editing, setEditing] = useState(false);
  if (memory && editing)
    return (
      <NewMemoryDialog
        open
        memory={memory}
        onOpenChange={(v) => {
          if (!v) setEditing(false);
        }}
      />
    );
  return (
    <Dialog
      open={!!memory}
      onOpenChange={(v) => {
        if (!v) {
          setConfirm(false);
          onClose();
        }
      }}
    >
      <DialogContent className="form-dialog">
        {memory && (
          <>
            {memory.image && <img className="detail-photo" src={memory.image} alt={memory.title} />}
            <DialogTitle className="text-2xl">{memory.title}</DialogTitle>
            <DialogDescription className="inline-date">
              <CalendarDays size={15} />
              {dateLabel(memory.memory_date)} · {memory.category}
            </DialogDescription>
            <p className="memory-story">{memory.description || "Le début d’un beau souvenir."}</p>
            <Button variant="outline" onClick={() => void toggleFavorite(memory)}>
              <Heart size={17} />
              {memory.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setConfirm(false);
                setEditing(true);
              }}
            >
              <Pencil size={16} />
              Modifier ce souvenir
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                if (!confirm) setConfirm(true);
                else
                  void removeMemory(memory.id).then((ok) => {
                    if (ok) {
                      setConfirm(false);
                      onClose();
                    }
                  });
              }}
            >
              <Trash2 size={16} />
              {confirm ? "Confirmer la suppression" : "Supprimer ce souvenir"}
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

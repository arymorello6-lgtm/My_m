import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createMemory,
  destroyMemory,
  editMemory,
  favoriteMemory,
  getMemories,
} from "@/lib/journal.functions";
import type { Memory } from "@/lib/memories";
import type { SessionUser } from "@/lib/server/account.server";
import { toast } from "sonner";

export type NewMemory = {
  title: string;
  memory_date: string;
  description: string;
  category: "Voyages" | "En famille" | "Entre amis" | "Petits bonheurs";
  photo?: string;
};
export type MemoryChanges = Omit<NewMemory, "photo"> & { photo?: string | null };
type Space = {
  user: SessionUser;
  memories: Memory[];
  loading: boolean;
  addMemory: (m: NewMemory) => Promise<boolean>;
  updateMemory: (id: string, m: MemoryChanges) => Promise<boolean>;
  toggleFavorite: (m: Memory) => Promise<void>;
  removeMemory: (id: string) => Promise<boolean>;
};
const SpaceContext = createContext<Space | null>(null);
export function useSpace() {
  const value = useContext(SpaceContext);
  if (!value) throw new Error("Espace indisponible");
  return value;
}
export function MemorySpace({ user, children }: { user: SessionUser; children: ReactNode }) {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["memories", user.id], queryFn: () => getMemories() });
  useEffect(() => {
    if (query.error) toast.error("Impossible de charger vos souvenirs. Réessayez dans un instant.");
  }, [query.error]);
  const refresh = () => client.invalidateQueries({ queryKey: ["memories"] });
  async function addMemory(m: NewMemory) {
    try {
      await createMemory({ data: m });
    } catch {
      toast.error("Votre souvenir n’a pas pu être enregistré. Réessayez.");
      return false;
    }
    await refresh();
    toast.success("Un joli souvenir de plus !");
    return true;
  }
  async function updateMemory(id: string, m: MemoryChanges) {
    try {
      await editMemory({ data: { ...m, id: Number(id) } });
    } catch {
      toast.error("Vos modifications n’ont pas pu être enregistrées. Réessayez.");
      return false;
    }
    await refresh();
    toast.success("Souvenir mis à jour.");
    return true;
  }
  async function toggleFavorite(m: Memory) {
    try {
      await favoriteMemory({ data: { id: Number(m.id), favorite: !m.favorite } });
      await refresh();
    } catch {
      toast.error("Le favori n’a pas pu être modifié.");
    }
  }
  async function removeMemory(id: string) {
    try {
      await destroyMemory({ data: { id: Number(id) } });
    } catch {
      toast.error("La suppression a échoué.");
      return false;
    }
    await refresh();
    toast.success("Souvenir supprimé.");
    return true;
  }
  return (
    <SpaceContext.Provider
      value={{
        user,
        memories: query.data ?? [],
        loading: query.isPending,
        addMemory,
        updateMemory,
        toggleFavorite,
        removeMemory,
      }}
    >
      {children}
    </SpaceContext.Provider>
  );
}

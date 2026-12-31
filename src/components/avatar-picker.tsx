import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { saveAvatar } from "@/lib/account.functions";
import { AVATAR_COLORS, avatarDataUri, randomSeeds, type AvatarColor } from "@/lib/avatar";
import type { SessionUser } from "@/lib/server/account.server";
import { ACCOUNT_KEY } from "./account-session";
import { Brand } from "./brand";

const COUNT = 8;

export function AvatarPicker({ user }: { user: SessionUser }) {
  const current = user.avatar;
  const currentSeed = current?.seed;
  const [seeds, setSeeds] = useState<string[]>([]);
  const [seed, setSeed] = useState(current?.seed ?? null);
  const [color, setColor] = useState<AvatarColor>(
    AVATAR_COLORS.find((c) => c.value === current?.color)?.value ?? AVATAR_COLORS[0].value,
  );
  const client = useQueryClient();
  const navigate = useNavigate();

  // Tirage fait dans le navigateur : le serveur produirait d'autres dessins que lui.
  useEffect(() => {
    setSeeds(currentSeed ? [currentSeed, ...randomSeeds(COUNT - 1)] : randomSeeds(COUNT));
  }, [currentSeed]);

  const save = useMutation({
    mutationFn: async (choice: { seed: string; color: AvatarColor }) => {
      await saveAvatar({ data: choice });
      await client.invalidateQueries({ queryKey: ACCOUNT_KEY });
      await navigate({ to: "/souvenirs" });
    },
  });

  return (
    <main className="avatar-page">
      <Link to="/souvenirs" aria-label="my M, accueil">
        <Brand />
      </Link>
      <div className="avatar-panel">
        <span className="eyebrow">UN PEU DE VOUS</span>
        <h1>Choisissez votre avatar</h1>
        <p>Vous pourrez en changer quand vous voudrez.</p>

        <div className="avatar-preview">
          {seed ? (
            <img src={avatarDataUri({ seed, color })} alt="Aperçu de votre avatar" />
          ) : (
            <span className="chalk">{user.displayName.charAt(0).toUpperCase()}</span>
          )}
        </div>

        <div className="avatar-grid" role="group" aria-label="Propositions d’avatars">
          {seeds.map((value, index) => (
            <button
              key={value}
              type="button"
              aria-label={`Proposition ${index + 1}`}
              aria-pressed={value === seed}
              onClick={() => setSeed(value)}
            >
              <img src={avatarDataUri({ seed: value, color })} alt="" />
            </button>
          ))}
        </div>
        <button type="button" className="avatar-more" onClick={() => setSeeds(randomSeeds(COUNT))}>
          <RefreshCw size={14} /> Autres propositions
        </button>

        <div className="avatar-colors" role="group" aria-label="Couleur de fond">
          {AVATAR_COLORS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={value === color}
              style={{ background: value }}
              onClick={() => setColor(value)}
            >
              {value === color && <Check size={14} />}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn avatar-submit"
          disabled={!seed || save.isPending}
          onClick={() => seed && save.mutate({ seed, color })}
        >
          {save.isPending ? "Un petit instant…" : "Valider"} <ArrowRight size={17} />
        </button>
        {save.isError && (
          <p role="alert" className="account-status">
            Votre avatar n’a pas pu être enregistré. Réessayez.
          </p>
        )}
        <Link to="/souvenirs" className="avatar-skip">
          {current ? "Annuler" : "Passer"}
        </Link>
      </div>
    </main>
  );
}

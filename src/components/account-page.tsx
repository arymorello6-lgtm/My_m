import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Heart, LockKeyhole, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Brand } from "./brand";
import { Scrapbook } from "./scrapbook";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useAccountSession } from "./account-session";
import { authenticate, signOut } from "@/lib/account.functions";
export function AccountPage({ signup }: { signup: boolean }) {
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { user, loading } = useAccountSession();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const auth = useMutation({
    mutationFn: async (data: { signup: boolean; username: string; password: string }) => {
      const { error } = await authenticate({ data });
      if (error) throw new Error(error);
      queryClient.clear();
      await navigate({ to: data.signup ? "/avatar" : "/souvenirs", replace: true });
    },
    onError: (error) => setMessage(error.message),
    onSuccess: () => setMessage(""),
  });
  // Seulement pour une visite avec session déjà ouverte : après l'envoi, la mutation choisit la page.
  useEffect(() => {
    if (user && auth.isIdle) void navigate({ to: "/souvenirs", replace: true });
  }, [user, auth.isIdle, navigate]);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    const fields = new FormData(e.currentTarget);
    auth.mutate({
      signup,
      username: String(fields.get("username") ?? ""),
      password: String(fields.get("password") ?? ""),
    });
  }
  return (
    <main className="account-page" data-testid={ready ? "account-ready" : "account-loading"}>
      <div className="account-left">
        <Link to="/" className="account-brand" aria-label="my M, accueil">
          <Brand />
        </Link>
        <div className="account-tools">
          <Link to="/" className="back-home">
            <ArrowLeft size={14} /> Retour à l’accueil
          </Link>
        </div>
        <div className="account-form-wrap">
          <span className="eyebrow">
            {signup ? "LE DÉBUT D’UNE JOLIE HISTOIRE" : "VOTRE PETIT COIN À VOUS"}
          </span>
          <h1>{signup ? "Bienvenue chez vous." : "Ravie de vous retrouver."}</h1>
          <p className="account-subtitle">
            {signup
              ? "Un espace tout doux pour les moments qui comptent."
              : "Vos souvenirs sont toujours à la même place."}
          </p>
          {loading || user ? (
            <p role="status">Ouverture de votre espace…</p>
          ) : (
            <>
              <form onSubmit={submit} className="account-form">
                <label htmlFor="username">Nom d’utilisateur</label>
                <div className="input-wrap">
                  <UserRound size={18} />
                  <input
                    id="username"
                    name="username"
                    placeholder="Votre petit nom"
                    autoComplete="username"
                    required
                    minLength={3}
                    maxLength={40}
                  />
                </div>
                <label htmlFor="password">Mot de passe</label>
                <div className="input-wrap">
                  <LockKeyhole size={18} />
                  <input
                    id="password"
                    name="password"
                    type={show ? "text" : "password"}
                    placeholder={signup ? "Au moins 8 caractères" : "Votre mot de passe"}
                    required
                    minLength={signup ? 8 : 1}
                    autoComplete={signup ? "new-password" : "current-password"}
                  />
                  <button
                    type="button"
                    aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    onClick={() => setShow(!show)}
                  >
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {signup && (
                  <p className="password-help">
                    Nom : 3 à 40 caractères, lettres sans accent, chiffres, - ou _. Mot de passe :
                    au moins 8 caractères.
                  </p>
                )}
                <button
                  className="btn account-submit"
                  type="submit"
                  disabled={auth.isPending || !ready}
                >
                  {auth.isPending
                    ? "Un petit instant…"
                    : signup
                      ? "Créer mon espace"
                      : "Me connecter"}
                  <ArrowRight size={17} />
                </button>
                {message && (
                  <p role="status" className="account-status">
                    {message}
                  </p>
                )}
              </form>
              <p className="account-switch">
                {signup ? "Déjà un petit espace ?" : "Pas encore de carnet ?"}{" "}
                <Link to={signup ? "/connexion" : "/inscription"}>
                  {signup ? "Connectez-vous" : "Créez votre espace"} <ArrowUpIcon />
                </Link>
              </p>
              <div className="account-reassurance">
                <Heart size={13} />
                <span>Un nom, un mot de passe. Et votre histoire.</span>
              </div>
              <p className="password-help account-recovery-note">
                Sans adresse e-mail, la récupération d’un mot de passe oublié par e-mail n’est pas
                disponible.
              </p>
            </>
          )}
        </div>
        <span className="account-bottom">Les belles choses restent. ♡</span>
      </div>
      <aside className="account-art" data-testid="account-illustration">
        <span className="eyebrow">LES MOMENTS PASSENT. LES SOUVENIRS RESTENT.</span>
        <h2>
          Une année à garder,
          <br />
          <span className="chalk">mille choses à raconter.</span>
        </h2>
        <Scrapbook compact variant={signup ? "travel" : "welcome"} />
        <p>Votre histoire mérite un joli écrin.</p>
        <span className="account-art-footer">
          UN PEU DE VOUS, POUR TOUJOURS. <Heart size={13} />
        </span>
      </aside>
    </main>
  );
}
function ArrowUpIcon() {
  return <ArrowRight size={13} />;
}

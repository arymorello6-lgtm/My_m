import { ThemeToggle } from "@/components/theme-toggle";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookHeart,
  CalendarDays,
  Mail,
  Heart,
  ArrowUpRight,
  LogOut,
  Sparkles,
  Menu,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useSpace } from "./memory-space";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { signOut } from "@/lib/account.functions";
import { toast } from "sonner";
import { Brand } from "./brand";
import { avatarDataUri } from "@/lib/avatar";
import type { SessionUser } from "@/lib/server/account.server";
export function AppLayout({ children }: { children: ReactNode }) {
  const { user } = useSpace();
  const client = useQueryClient();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  async function logout() {
    try {
      await signOut();
      client.clear();
      await navigate({ to: "/connexion", replace: true });
    } catch {
      toast.error("La déconnexion a échoué.");
    }
  }
  const [menu, setMenu] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  // Le thème se choisit uniquement sur le tableau de bord.
  const onDashboard = path === "/souvenirs";
  const nav = [
    { to: "/souvenirs" as const, label: "Mes souvenirs", icon: BookHeart },
    { to: "/calendrier" as const, label: "Mon calendrier", icon: CalendarDays },
    { to: "/cartes" as const, label: "Mes cartes de vœux", icon: Mail },
    { to: "/favoris" as const, label: "Mes favoris", icon: Heart },
  ];
  return (
    <div className="app-shell" data-testid={ready ? "app-ready" : "app-starting"}>
      <div className="mobile-bar">
        <Link to="/souvenirs" aria-label="my M, accueil">
          <Brand />
        </Link>
        <div className="mobile-actions">
          {onDashboard && <ThemeToggle />}
          <AvatarLink user={user} />
          <button
            type="button"
            aria-label="Me déconnecter"
            title="Me déconnecter"
            onClick={() => void logout()}
          >
            <LogOut size={19} />
          </button>
          <button
            aria-label={menu ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <aside className={`sidebar ${menu ? "is-open" : ""}`}>
        <Link to="/souvenirs" className="logo-link" aria-label="my M, accueil">
          <Brand />
        </Link>
        <p className="brand-tagline">
          Les moments passent.
          <br />
          Les souvenirs restent.
        </p>
        <div className="nav-caption">MON PETIT UNIVERS</div>
        <nav aria-label="Navigation principale">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMenu(false)}
              className={`nav-item ${path === to ? "active" : ""}`}
            >
              <Icon size={19} />
              {label}
              {path === to && <span className="nav-dot" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-note">
          <Sparkles size={23} />
          <p className="chalk">
            Une année à garder,
            <br />
            mille choses à raconter.
          </p>
          <span>
            Votre histoire mérite
            <br />
            un joli écrin.
          </span>
          <Link to="/cartes">
            Créer une carte <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="account">
          <AvatarLink user={user} />
          <div>
            <strong>{user.displayName}</strong>
            <button onClick={() => void logout()}>
              <LogOut size={12} /> Me déconnecter
            </button>
          </div>
          {onDashboard && <ThemeToggle />}
        </div>
        <span className="sidebar-foot">Un peu de vous, pour toujours ♡</span>
      </aside>
      <main className="main-content">
        {children}
        <footer className="page-footer">
          <Brand />
          <span>Fait pour les moments qui comptent.</span>
          <Heart size={14} />
        </footer>
      </main>
    </div>
  );
}

function AvatarLink({ user }: { user: SessionUser }) {
  return (
    <Link to="/avatar" className="avatar" aria-label="Changer mon avatar" title="Changer mon avatar">
      {user.avatar ? (
        <img src={avatarDataUri(user.avatar)} alt="Mon avatar" />
      ) : (
        user.displayName.charAt(0).toUpperCase()
      )}
    </Link>
  );
}

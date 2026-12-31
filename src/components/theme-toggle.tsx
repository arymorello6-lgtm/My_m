import { Moon, Sun } from "lucide-react";
import { THEME_KEY } from "@/lib/theme";

export function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      // Stockage indisponible : le choix vaut pour cette visite seulement.
    }
  }
  // Les deux icônes sont rendues, le CSS choisit : le serveur ignore le thème du navigateur.
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label="Changer de thème clair ou sombre"
      title="Thème clair ou sombre"
    >
      <Moon className="icon-moon" size={17} />
      <Sun className="icon-sun" size={17} />
    </button>
  );
}

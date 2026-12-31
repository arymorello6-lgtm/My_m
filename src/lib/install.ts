// Chrome annonce l'installation possible très tôt, parfois avant le chargement de React :
// ce script la met de côté pour le bouton de la page d'accueil.
export const INSTALL_SCRIPT = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__installPrompt=e})`;

// Dans l'application installée, il n'y a pas de page de présentation.
export const APP_MODE_SCRIPT = `if(matchMedia("(display-mode: standalone)").matches||navigator.standalone||window.MyMAndroid){document.documentElement.classList.add("in-app");if(location.pathname==="/")location.replace("/souvenirs")}`;

export type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    __installPrompt?: InstallPrompt | undefined;
  }
}

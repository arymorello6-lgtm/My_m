import { Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import "@/lib/install";

export function InstallButton() {
  const [visible, setVisible] = useState(false);
  const [help, setHelp] = useState("");

  useEffect(() => {
    // Inutile si le site est déjà ouvert comme application.
    const installed =
      window.matchMedia?.("(display-mode: standalone)").matches || "MyMAndroid" in window;
    setVisible(!installed);
    const done = () => setVisible(false);
    window.addEventListener("appinstalled", done);
    return () => window.removeEventListener("appinstalled", done);
  }, []);

  async function install() {
    const prompt = window.__installPrompt;
    if (prompt) {
      window.__installPrompt = undefined;
      await prompt.prompt();
      await prompt.userChoice;
      return;
    }
    const apple =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
    setHelp(
      apple
        ? "Touchez Partager, puis « Sur l’écran d’accueil »."
        : "Ouvrez le menu de votre navigateur, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».",
    );
  }

  if (!visible) return null;
  return (
    <div className="install-app">
      <button type="button" className="discover-link" onClick={() => void install()}>
        <Smartphone size={16} /> Installer l’application
      </button>
      {help && <p role="status">{help}</p>}
    </div>
  );
}

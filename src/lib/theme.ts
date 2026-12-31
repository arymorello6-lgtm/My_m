export const THEME_KEY = "mym-theme";
// Exécuté avant l'affichage pour éviter un éclair clair en thème sombre.
export const THEME_SCRIPT = `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

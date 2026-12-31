// @lovable.dev/vite-tanstack-config fournit déjà les plugins TanStack, React et Tailwind.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // Serveur Node (et non Cloudflare) : mysql2 a besoin d'une connexion TCP.
  // Netlify définit NETLIFY pendant sa construction ; ailleurs, serveur Node classique.
  nitro: { preset: process.env["NETLIFY"] ? "netlify" : "node-server" },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});

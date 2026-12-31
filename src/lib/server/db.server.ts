import mysql from "mysql2/promise";

let pool: mysql.Pool | undefined;

export function db() {
  if (pool) return pool;
  if (!process.env["DATABASE_URL"]) {
    // En développement, Vite ne charge pas .env côté serveur.
    try {
      process.loadEnvFile();
    } catch {
      // Pas de fichier .env : l'erreur ci-dessous l'explique.
    }
  }
  const url = process.env["DATABASE_URL"];
  if (!url) throw new Error("DATABASE_URL manquante : copiez .env.example vers .env.");
  // MySQL 8 sans TLS : la récupération de la clé publique n'est admise que sur la machine locale.
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname);
  pool = mysql.createPool({
    uri: url,
    connectionLimit: 10,
    charset: "utf8mb4",
    timezone: "Z",
    allowPublicKeyRetrieval: local,
    // Une base en ligne (TiDB Cloud, etc.) exige une connexion chiffrée.
    ...(local ? {} : { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } }),
  });
  return pool;
}

import { createHash, randomBytes } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { AvatarChoice } from "../avatar";
import { normalizeUsername } from "../username";
import { db } from "./db.server";
import { hashPassword, verifyPassword } from "./password.server";

export const SESSION_SECONDS = 60 * 60 * 24 * 30;
export type Account = { id: number; username: string; displayName: string };
export type SessionUser = Account & { avatar: AvatarChoice | null };

// Une erreur prévue, dont le message peut être affiché à l'utilisateur.
export class AccountError extends Error {}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

function checkName(value: string) {
  try {
    return normalizeUsername(value);
  } catch (error) {
    throw new AccountError((error as Error).message);
  }
}

export async function createAccount(name: string, password: string): Promise<Account> {
  const username = checkName(name);
  if (password.length < 8 || password.length > 200) {
    throw new AccountError("Choisissez un mot de passe de 8 à 200 caractères.");
  }
  const displayName = name.trim();
  try {
    const [result] = await db().execute<ResultSetHeader>(
      "INSERT INTO users (username, display_name, password_hash) VALUES (?, ?, ?)",
      [username, displayName, await hashPassword(password)],
    );
    return { id: result.insertId, username, displayName };
  } catch (error) {
    // La contrainte UNIQUE tranche, même si deux inscriptions arrivent en même temps.
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") {
      throw new AccountError("Ce nom est déjà utilisé. Choisissez-en un autre ou connectez-vous.");
    }
    throw error;
  }
}

// Frein contre les essais répétés (en mémoire : remis à zéro au redémarrage).
const failures = new Map<string, { count: number; until: number }>();

export async function checkCredentials(name: string, password: string): Promise<Account> {
  const username = checkName(name);
  const entry = failures.get(username);
  if (entry && entry.until > Date.now() && entry.count >= 5) {
    throw new AccountError("Trop de tentatives rapprochées. Patientez un quart d’heure.");
  }
  const [rows] = await db().execute<RowDataPacket[]>(
    "SELECT id, username, display_name, password_hash FROM users WHERE username = ?",
    [username],
  );
  const row = rows[0];
  if (!row || !(await verifyPassword(password, String(row["password_hash"])))) {
    const active = entry && entry.until > Date.now() ? entry.count : 0;
    failures.set(username, { count: active + 1, until: Date.now() + 15 * 60_000 });
    throw new AccountError("Le nom ou le mot de passe est incorrect.");
  }
  failures.delete(username);
  return { id: Number(row["id"]), username, displayName: String(row["display_name"]) };
}

export async function openSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  await db().execute("DELETE FROM sessions WHERE expires_at <= UTC_TIMESTAMP()");
  await db().execute(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ? SECOND)",
    [sha256(token), userId, String(SESSION_SECONDS)],
  );
  return token;
}

export async function findSession(token: string): Promise<SessionUser | null> {
  const [rows] = await db().execute<RowDataPacket[]>(
    `SELECT u.id, u.username, u.display_name, u.avatar_seed, u.avatar_color FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
    [sha256(token)],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: Number(row["id"]),
    username: String(row["username"]),
    displayName: String(row["display_name"]),
    avatar:
      row["avatar_seed"] && row["avatar_color"]
        ? { seed: String(row["avatar_seed"]), color: String(row["avatar_color"]) }
        : null,
  };
}

export async function setAvatar(userId: number, { seed, color }: AvatarChoice) {
  await db().execute("UPDATE users SET avatar_seed = ?, avatar_color = ? WHERE id = ?", [
    seed,
    color,
    userId,
  ]);
}

export async function closeSession(token: string) {
  await db().execute("DELETE FROM sessions WHERE token_hash = ?", [sha256(token)]);
}

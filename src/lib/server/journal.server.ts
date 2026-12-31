import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { db } from "./db.server";
import type { Memory } from "../memories";

// Chaque requête filtre sur user_id : personne ne lit ni ne modifie les données d'un autre.

export async function listMemories(userId: number): Promise<Memory[]> {
  const [rows] = await db().execute<RowDataPacket[]>(
    `SELECT id, title, DATE_FORMAT(memory_date, '%Y-%m-%d') AS memory_date, description, category,
            favorite, LENGTH(photo) AS photo_size
     FROM memories WHERE user_id = ? ORDER BY memory_date DESC, id DESC`,
    [userId],
  );
  return rows.map((r) => ({
    id: String(r["id"]),
    title: String(r["title"]),
    memory_date: String(r["memory_date"]),
    description: String(r["description"]),
    category: String(r["category"]),
    favorite: Boolean(r["favorite"]),
    // La taille change avec la photo : le navigateur recharge la nouvelle image.
    ...(r["photo_size"] ? { image: `/photos/${r["id"]}?v=${r["photo_size"]}` } : {}),
  }));
}

// L'image est reconnue à ses premiers octets, pas à ce que le navigateur annonce.
export function decodeJpeg(base64: string) {
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length < 4 || bytes.length > 2_000_000) throw new Error("Photo trop lourde ou vide.");
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    throw new Error("Ce fichier n’est pas une photo valide.");
  }
  return bytes;
}

export async function insertMemory(
  userId: number,
  m: {
    title: string;
    memory_date: string;
    description: string;
    category: string;
    photo?: string | undefined;
  },
) {
  await db().execute<ResultSetHeader>(
    `INSERT INTO memories (user_id, title, memory_date, description, category, photo)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      userId,
      m.title,
      m.memory_date,
      m.description,
      m.category,
      m.photo ? decodeJpeg(m.photo) : null,
    ],
  );
}

// photo absente : on garde l'actuelle ; null : on la retire.
export async function updateMemory(
  userId: number,
  id: number,
  m: {
    title: string;
    memory_date: string;
    description: string;
    category: string;
    photo?: string | null | undefined;
  },
) {
  const fields = [m.title, m.memory_date, m.description, m.category];
  const photo = m.photo === undefined ? [] : [m.photo === null ? null : decodeJpeg(m.photo)];
  const [result] = await db().execute<ResultSetHeader>(
    `UPDATE memories SET title = ?, memory_date = ?, description = ?, category = ?${photo.length ? ", photo = ?" : ""}
     WHERE id = ? AND user_id = ?`,
    [...fields, ...photo, id, userId],
  );
  if (!result.affectedRows) throw new Error("Souvenir introuvable.");
}

export async function setFavorite(userId: number, id: number, favorite: boolean) {
  await db().execute("UPDATE memories SET favorite = ? WHERE id = ? AND user_id = ?", [
    favorite ? 1 : 0,
    id,
    userId,
  ]);
}

export async function deleteMemory(userId: number, id: number) {
  await db().execute("DELETE FROM memories WHERE id = ? AND user_id = ?", [id, userId]);
}

export async function readPhoto(userId: number, id: number): Promise<Buffer | null> {
  const [rows] = await db().execute<RowDataPacket[]>(
    "SELECT photo FROM memories WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return (rows[0]?.["photo"] as Buffer | undefined) ?? null;
}

export async function listCards(userId: number) {
  const [rows] = await db().execute<RowDataPacket[]>(
    `SELECT id, recipient, message, signature, theme, headline, highlight, layout,
            LENGTH(photo) AS photo_size, created_at FROM greeting_cards
     WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 100`,
    [userId],
  );
  return rows.map((r) => ({
    id: String(r["id"]),
    recipient: String(r["recipient"]),
    message: String(r["message"]),
    signature: String(r["signature"]),
    theme: String(r["theme"]),
    headline: String(r["headline"]),
    highlight: String(r["highlight"]),
    layout: String(r["layout"]),
    photo: r["photo_size"] ? `/card-photos/${r["id"]}?v=${r["photo_size"]}` : null,
    created_at: new Date(r["created_at"] as string).toISOString(),
  }));
}

export async function deleteCard(userId: number, id: number) {
  await db().execute("DELETE FROM greeting_cards WHERE id = ? AND user_id = ?", [id, userId]);
}

export async function readCardPhoto(userId: number, id: number): Promise<Buffer | null> {
  const [rows] = await db().execute<RowDataPacket[]>(
    "SELECT photo FROM greeting_cards WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return (rows[0]?.["photo"] as Buffer | undefined) ?? null;
}

export type CardInput = {
  recipient: string;
  message: string;
  signature: string;
  theme: string;
  headline: string;
  highlight: string;
  layout: string;
  // Absente : on garde la photo actuelle ; null : on la retire.
  photo?: string | null | undefined;
};

const cardValues = (c: CardInput) => [
  c.recipient,
  c.message,
  c.signature,
  c.theme,
  c.headline,
  c.highlight,
  c.layout,
];

export async function insertCard(userId: number, c: CardInput) {
  const [result] = await db().execute<ResultSetHeader>(
    `INSERT INTO greeting_cards
       (user_id, recipient, message, signature, theme, headline, highlight, layout, photo)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, ...cardValues(c), c.photo ? decodeJpeg(c.photo) : null],
  );
  return String(result.insertId);
}

export async function updateCard(userId: number, id: number, c: CardInput) {
  const photo = c.photo === undefined ? [] : [c.photo === null ? null : decodeJpeg(c.photo)];
  const [result] = await db().execute<ResultSetHeader>(
    `UPDATE greeting_cards SET recipient = ?, message = ?, signature = ?, theme = ?,
       headline = ?, highlight = ?, layout = ?${photo.length ? ", photo = ?" : ""}
     WHERE id = ? AND user_id = ?`,
    [...cardValues(c), ...photo, id, userId],
  );
  if (!result.affectedRows) throw new Error("Carte introuvable.");
}

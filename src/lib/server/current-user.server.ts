import { getCookie } from "@tanstack/react-start/server";
import { findSession } from "./account.server";

export const COOKIE = "mym_session";

export async function currentUser() {
  const token = getCookie(COOKIE);
  return token ? await findSession(token) : null;
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new Error("Votre session a expiré. Reconnectez-vous.");
  return user;
}

import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import {
  AccountError,
  checkCredentials,
  closeSession,
  createAccount,
  openSession,
  SESSION_SECONDS,
  setAvatar,
} from "./server/account.server";
import { COOKIE, currentUser, requireUser } from "./server/current-user.server";
import { AVATAR_COLORS, AVATAR_SEED_PATTERN } from "./avatar";

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env["COOKIE_SECURE"] === "true",
  path: "/",
});

export const authenticate = createServerFn({ method: "POST" })
  .validator(
    z.object({ signup: z.boolean(), username: z.string().max(100), password: z.string().max(200) }),
  )
  .handler(async ({ data }) => {
    try {
      const account = data.signup
        ? await createAccount(data.username, data.password)
        : await checkCredentials(data.username, data.password);
      setCookie(COOKIE, await openSession(account.id), {
        ...cookieOptions(),
        maxAge: SESSION_SECONDS,
      });
      return { error: null };
    } catch (error) {
      if (error instanceof AccountError) return { error: error.message };
      // Les détails techniques restent dans le journal du serveur.
      console.error(error);
      return { error: "Service indisponible pour le moment. Réessayez." };
    }
  });

export const currentAccount = createServerFn({ method: "GET" }).handler(() => currentUser());

export const saveAvatar = createServerFn({ method: "POST" })
  .validator(
    z.object({
      seed: z.string().regex(AVATAR_SEED_PATTERN),
      color: z.enum(AVATAR_COLORS.map((color) => color.value)),
    }),
  )
  .handler(async ({ data }) => {
    const user = await requireUser();
    await setAvatar(user.id, data);
  });

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  const token = getCookie(COOKIE);
  if (token) await closeSession(token);
  deleteCookie(COOKIE, cookieOptions());
});

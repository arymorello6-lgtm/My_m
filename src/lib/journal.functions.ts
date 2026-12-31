import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "./server/current-user.server";
import { CARD_LAYOUT_IDS } from "./cards";
import * as journal from "./server/journal.server";

const id = z.coerce.number().int().positive();

export const getMemories = createServerFn({ method: "GET" }).handler(async () =>
  journal.listMemories((await requireUser()).id),
);

const memory = z.object({
  title: z.string().trim().min(1).max(120),
  memory_date: z.iso.date(),
  description: z.string().max(5000),
  category: z.enum(["Voyages", "En famille", "Entre amis", "Petits bonheurs"]),
  photo: z.string().max(2_800_000).optional(),
});

export const createMemory = createServerFn({ method: "POST" })
  .validator(memory)
  .handler(async ({ data }) => journal.insertMemory((await requireUser()).id, data));

export const editMemory = createServerFn({ method: "POST" })
  .validator(memory.extend({ id, photo: z.string().max(2_800_000).nullable().optional() }))
  .handler(async ({ data: { id, ...values } }) =>
    journal.updateMemory((await requireUser()).id, id, values),
  );

export const favoriteMemory = createServerFn({ method: "POST" })
  .validator(z.object({ id, favorite: z.boolean() }))
  .handler(async ({ data }) =>
    journal.setFavorite((await requireUser()).id, data.id, data.favorite),
  );

export const destroyMemory = createServerFn({ method: "POST" })
  .validator(z.object({ id }))
  .handler(async ({ data }) => journal.deleteMemory((await requireUser()).id, data.id));

export const getCards = createServerFn({ method: "GET" }).handler(async () =>
  journal.listCards((await requireUser()).id),
);

const card = z.object({
  recipient: z.string().max(120),
  message: z.string().trim().min(1).max(1500),
  signature: z.string().max(100),
  theme: z.enum(["violet", "rose", "sage"]),
  headline: z.string().max(80),
  highlight: z.string().max(20),
  layout: z.enum(CARD_LAYOUT_IDS),
  photo: z.string().max(2_800_000).nullable().optional(),
});

export const createCard = createServerFn({ method: "POST" })
  .validator(card)
  .handler(async ({ data }) => journal.insertCard((await requireUser()).id, data));

export const editCard = createServerFn({ method: "POST" })
  .validator(card.extend({ id }))
  .handler(async ({ data: { id, ...values } }) =>
    journal.updateCard((await requireUser()).id, id, values),
  );

export const destroyCard = createServerFn({ method: "POST" })
  .validator(z.object({ id }))
  .handler(async ({ data }) => journal.deleteCard((await requireUser()).id, data.id));

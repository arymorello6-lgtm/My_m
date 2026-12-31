import { createFileRoute } from "@tanstack/react-router";
import { currentUser } from "@/lib/server/current-user.server";
import { readCardPhoto } from "@/lib/server/journal.server";

export const Route = createFileRoute("/card-photos/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const user = await currentUser();
        const id = Number(params.id);
        const photo = user && Number.isInteger(id) ? await readCardPhoto(user.id, id) : null;
        if (!photo) return new Response("Photo introuvable", { status: 404 });
        return new Response(new Uint8Array(photo), {
          headers: {
            "content-type": "image/jpeg",
            "cache-control": "private, no-store",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});

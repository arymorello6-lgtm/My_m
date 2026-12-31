import { createFileRoute, redirect } from "@tanstack/react-router";
import { AvatarPicker } from "@/components/avatar-picker";
import { currentAccount } from "@/lib/account.functions";

export const Route = createFileRoute("/avatar")({
  head: () => ({ meta: [{ title: "Mon avatar — my M" }] }),
  beforeLoad: async () => {
    const user = await currentAccount();
    if (!user) throw redirect({ to: "/connexion" });
    return { user };
  },
  component: AvatarRoute,
});

function AvatarRoute() {
  const { user } = Route.useRouteContext();
  return <AvatarPicker user={user} />;
}

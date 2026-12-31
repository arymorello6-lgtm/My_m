import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppLayout } from "@/components/app-layout";
import { MemorySpace } from "@/components/memory-space";
import { currentAccount } from "@/lib/account.functions";

// Toutes les pages du carnet exigent une session.
export const Route = createFileRoute("/_app")({
  beforeLoad: async () => {
    const user = await currentAccount();
    if (!user) throw redirect({ to: "/connexion" });
    return { user };
  },
  component: PrivateSpace,
});

function PrivateSpace() {
  const { user } = Route.useRouteContext();
  return (
    <MemorySpace user={user}>
      <AppLayout>
        <Outlet />
      </AppLayout>
    </MemorySpace>
  );
}

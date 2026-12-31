import { useQuery } from "@tanstack/react-query";
import { currentAccount } from "@/lib/account.functions";

export const ACCOUNT_KEY = ["account"] as const;

export function useAccountSession() {
  const query = useQuery({ queryKey: ACCOUNT_KEY, queryFn: () => currentAccount(), retry: 1 });
  return { user: query.data ?? null, loading: query.isPending };
}

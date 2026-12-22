"use client";

import useSWR from "swr";
import api from "@/lib/api";
import { asList } from "@/lib/format";
import { notificationsService } from "@/lib/services/notifications";

const opts = { revalidateOnFocus: false, dedupingInterval: 15000 };

const PAGINATED = ["/commandes", "/articles/admin"];
const listFetcher = (url: string) => api.get(url, PAGINATED.includes(url) ? { params: { limit: 1000 } } : undefined).then(asList);

/** Liste admin mise en cache (SWR) : partage des données entre pages + bouton actualiser. */
export function useAdminList(url: string | null) {
  const { data, error, isLoading, mutate } = useSWR(url, listFetcher, opts);
  return { rows: (data || []) as any[], error, loading: isLoading, refresh: () => mutate() };
}

export function useAdminNotifications(enabled = true) {
  const { data, isLoading, mutate } = useSWR(enabled ? "admin-notifs" : null, () => notificationsService.getAdminNotifications(), { ...opts, refreshInterval: 60000 });
  return { rows: (data?.data || []) as any[], unread: data?.nonLues || 0, loading: isLoading, refresh: () => mutate() };
}

export const isAboActive = (abo: any) => {
  if (abo.fin || abo.inactif) return false;
  const end = new Date(abo.dateFin || abo.date_fin);
  if (Number.isNaN(end.getTime())) return false;
  end.setHours(23, 59, 59, 999);
  return end >= new Date();
};

export const planOf = (abo: any) => abo?.typecompte || abo?.typeCompte || abo?.type_compte || null;

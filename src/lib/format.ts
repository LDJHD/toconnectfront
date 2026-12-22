import { BACKEND_URL } from "./api";

export const fcfa = (n: number | string | null | undefined) =>
  `${Math.round(Number(n || 0)).toLocaleString("fr-FR")} F`;

export const dateFr = (d?: string | null, withTime = false) => {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "—";
  return withTime
    ? date.toLocaleString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
};

export const daysUntil = (d?: string | null) => {
  if (!d) return null;
  const end = new Date(d);
  if (Number.isNaN(end.getTime())) return null;
  end.setHours(23, 59, 59, 999);
  return Math.ceil((end.getTime() - Date.now()) / 86400000);
};

/** Message d'erreur lisible quel que soit le format renvoyé par l'API (message | error | errors[]). */
export const apiError = (err: any, fallback = "Une erreur est survenue") => {
  const d = err?.response?.data;
  if (!d) return err?.code === "ECONNABORTED" ? "Le serveur met trop de temps à répondre." : fallback;
  if (typeof d === "string") return d;
  if (Array.isArray(d.errors) && d.errors[0]?.message) return d.errors[0].message;
  return d.message || d.error || d.details || fallback;
};

/** Normalise une réponse API (tableau direct, {data: []}, pagination Lucid). */
export const asList = (res: any): any[] => {
  const d = res?.data ?? res;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.data)) return d.data;
  return [];
};

export const articleImage = (a: any) => {
  if (a?.images?.length) {
    const main = a.images.find((i: any) => i.principal) || a.images[0];
    const url = main.imageUrl || main.image_url;
    if (url) return url.startsWith("http") ? url : `${BACKEND_URL}${url}`;
  }
  return a?.image || "/assets/img/common/about.png";
};

export const planImage = (plan: any, fallbacks: Record<string, string>) =>
  plan?.image ? `${BACKEND_URL}/${plan.image}` : fallbacks[plan?.plateforme] || "/assets/img/category/netflix.jpeg";

export const slugify = (s: string) =>
  (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export const ORDER_STATUS: Record<string, { label: string; tone: "warning" | "info" | "primary" | "success" | "danger" }> = {
  en_attente: { label: "En attente", tone: "warning" },
  confirmee: { label: "Confirmée", tone: "info" },
  en_preparation: { label: "En préparation", tone: "primary" },
  livree: { label: "Livrée", tone: "success" },
  annulee: { label: "Annulée", tone: "danger" },
};

"use client";

import { useEffect, useState } from "react";
import { authService } from "./services/auth";
import { getUserSession } from "./session";

/** Résumé fidélité du client connecté + calcul de la remise sur un sous-total. */
export function useLoyalty(subTotal: number) {
  const [loyalty, setLoyalty] = useState<any>(null);

  useEffect(() => {
    const id = Number(getUserSession()?.utilisateur?.id);
    if (!id) return;
    authService.getLoyaltySummary(id).then((r) => setLoyalty(r.data || null)).catch(() => setLoyalty(null));
  }, []);

  const pct = Number(loyalty?.canApplyReduction ? loyalty?.reductionPourcentage || 0 : 0);
  // Même arrondi que le backend (2 décimales) pour un total identique à la commande enregistrée.
  const remise = pct > 0 ? Number(((subTotal * pct) / 100).toFixed(2)) : 0;
  return { loyalty, pct, remise, total: Number((subTotal - remise).toFixed(2)) };
}

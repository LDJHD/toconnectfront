"use client";

import { useState } from "react";
import { FiCopy, FiEye, FiEyeOff, FiRefreshCw, FiCalendar } from "react-icons/fi";
import { Badge, Btn } from "@/components/dashboard/ui";
import { PLATFORM_IMAGES } from "@/lib/brand";
import { dateFr, daysUntil, fcfa, planImage, apiError } from "@/lib/format";
import { paiementService } from "@/lib/services/paiement";
import { showErrorToast, showSuccessToast } from "@/components/toast-popup/Toastify";

export const planOf = (abo: any) => abo?.typecompte || abo?.typeCompte || abo?.type_compte || null;

export const isActive = (abo: any) => {
  if (abo.fin || abo.inactif) return false;
  const d = daysUntil(abo.dateFin || abo.date_fin);
  return d !== null && d >= 0;
};

/** Renouvellement : même logique que l'ancienne page (paiement mode "reabonnement"). */
export async function renouveler(abo: any, me: any, moyen: "fedapay" | "geniuspay", duree = 1) {
  const plan = planOf(abo);
  if (!plan) { showErrorToast("Formule introuvable pour cet abonnement."); return false; }
  const prix = Number(plan.prix);
  const infos = { nom: me?.nom || "", email: me?.email || "", telephone: me?.telephone || "" };
  const data = {
    montant: prix * duree,
    description: `Renouvellement ${plan.nom || plan.plateforme || ""}`,
    ...infos,
    metadata: {
      mode: "reabonnement", abonnementId: abo.id, typeCompteId: plan.id, duree, montant: prix * duree, prix,
      plateforme: plan.plateforme || "", nbEcran: plan.nombreEcran || plan.nombre_ecran || 1, composition: plan.composition || "", ...infos,
    },
  };
  try {
    const res = moyen === "fedapay" ? await paiementService.initierFedaPay(data) : await paiementService.initierGeniusPay(data);
    const url = res.data?.data?.checkoutUrl || res.data?.checkoutUrl;
    if (url) { window.location.href = url; return true; }
    showErrorToast("Impossible d'initialiser le paiement. Réessayez.");
  } catch (e) {
    showErrorToast(apiError(e, "Erreur lors de l'initialisation du paiement."));
  }
  return false;
}

function Cred({ label, value, secret }: { label: string; value?: string; secret?: boolean }) {
  const [show, setShow] = useState(!secret);
  if (!value) return null;
  return (
    <div className="db-cred">
      <div style={{ minWidth: 0 }}>
        <small>{label}</small>
        <span>{show ? value : "•".repeat(Math.min(10, value.length))}</span>
      </div>
      <div className="db-cred__btns">
        {secret && <button className="db-icon-action" title={show ? "Masquer" : "Afficher"} onClick={() => setShow(!show)}>{show ? <FiEyeOff /> : <FiEye />}</button>}
        <button className="db-icon-action" title="Copier" onClick={() => { navigator.clipboard?.writeText(value); showSuccessToast(`${label} copié`); }}><FiCopy /></button>
      </div>
    </div>
  );
}

export function SubscriptionCard({ abo, me, moyen, compact }: { abo: any; me: any; moyen: "fedapay" | "geniuspay"; compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const plan = planOf(abo);
  const active = isActive(abo);
  const left = daysUntil(abo.dateFin) ?? 0;
  const total = Math.max(1, Math.round((new Date(abo.dateFin).getTime() - new Date(abo.dateDebut).getTime()) / 86400000));
  const pct = active ? Math.max(3, Math.min(100, (left / total) * 100)) : 0;
  const tone = !active ? "neutral" : left <= 3 ? "danger" : left <= 7 ? "warning" : "success";

  return (
    <div className="db-sub">
      <div className="db-sub__head">
        <img src={planImage(plan, PLATFORM_IMAGES)} alt="" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <b>{plan?.nom || "Abonnement"}</b>
          <small>{plan?.plateforme} · {abo.nbEcran || plan?.nombreEcran || 1} écran(s)</small>
        </div>
        <Badge tone={tone}>{active ? (left <= 0 ? "Expire aujourd'hui" : `${left} j restants`) : "Expiré"}</Badge>
      </div>
      <div className="db-sub__body">
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".78rem", color: "var(--tc-muted)", marginBottom: 6 }}>
            <span><FiCalendar /> {dateFr(abo.dateDebut)}</span><span>{dateFr(abo.dateFin)}</span>
          </div>
          <div className={`db-progress ${tone === "warning" ? "db-progress--warn" : tone === "danger" ? "db-progress--danger" : ""}`}><span style={{ width: `${pct}%` }} /></div>
        </div>
        {active && !compact && (
          <>
            <Cred label="Email du compte" value={abo.compte?.emailCompte} />
            <Cred label="Mot de passe" value={abo.compte?.motDePasse} secret />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Cred label="Profil" value={abo.profil?.nomProfil} />
              <Cred label="Code PIN" value={abo.profil?.pin} secret />
            </div>
          </>
        )}
        {!active && !compact && <p style={{ margin: 0, fontSize: ".85rem", color: "var(--tc-muted)" }}>Cet abonnement est terminé. Renouvelez-le pour retrouver vos accès.</p>}
      </div>
      <div className="db-sub__foot">
        <span style={{ fontSize: ".85rem" }}><b style={{ color: "var(--tc-ink)" }}>{fcfa(plan?.prix)}</b> <span style={{ color: "var(--tc-muted)" }}>/ mois</span></span>
        <Btn size="sm" variant={active && left > 7 ? "ghost" : "primary"} loading={busy}
          onClick={async () => { setBusy(true); const ok = await renouveler(abo, me, moyen); if (!ok) setBusy(false); }}>
          <FiRefreshCw /> Renouveler 1 mois
        </Btn>
      </div>
    </div>
  );
}

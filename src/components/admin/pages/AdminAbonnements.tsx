"use client";

import { useMemo, useState } from "react";
import { FiRefreshCw, FiStopCircle, FiTrash2, FiEye } from "react-icons/fi";
import { PageHeader, DataTable, Btn, Badge, Segmented, IconAction, useConfirm, UserCell, Modal } from "@/components/dashboard/ui";
import { dateFr, daysUntil, apiError, fcfa } from "@/lib/format";
import api from "@/lib/api";
import { adminService } from "@/lib/services/admin";
import { showErrorToast, showSuccessToast } from "@/components/toast-popup/Toastify";
import { useAdminList, isAboActive, planOf } from "../data";

export default function AdminAbonnements() {
  const { rows, loading, refresh } = useAdminList("/abonnements");
  const [filter, setFilter] = useState<"all" | "actif" | "bientot" | "inactif">("actif");
  const [platform, setPlatform] = useState("");
  const [detail, setDetail] = useState<any>(null);
  const { confirm, dialog } = useConfirm();

  const platforms = useMemo(() => [...new Set(rows.map((r) => planOf(r)?.plateforme).filter(Boolean))] as string[], [rows]);

  const counts = useMemo(() => {
    const actifs = rows.filter(isAboActive);
    return {
      all: rows.length,
      actif: actifs.length,
      bientot: actifs.filter((a) => (daysUntil(a.dateFin) ?? 99) <= 7).length,
      inactif: rows.length - actifs.length,
    };
  }, [rows]);

  const filtered = useMemo(() => rows.filter((r) => {
    const active = isAboActive(r);
    if (filter === "actif" && !active) return false;
    if (filter === "inactif" && active) return false;
    if (filter === "bientot" && !(active && (daysUntil(r.dateFin) ?? 99) <= 7)) return false;
    if (platform && planOf(r)?.plateforme !== platform) return false;
    return true;
  }), [rows, filter, platform]);

  const terminer = async (a: any) => {
    if (!(await confirm({ title: "Terminer l'abonnement ?", text: "La place sur le compte sera libérée et le client sera notifié.", confirmLabel: "Terminer", danger: true }))) return;
    try { await adminService.terminerAbonnement(a.id); showSuccessToast("Abonnement terminé"); refresh(); } catch (e) { showErrorToast(apiError(e)); }
  };
  const supprimer = async (a: any) => {
    if (!(await confirm({ title: "Supprimer l'abonnement ?", text: "Cette action est définitive.", confirmLabel: "Supprimer", danger: true }))) return;
    try { await api.delete(`/abonnements/delete/${a.id}`); showSuccessToast("Abonnement supprimé"); refresh(); } catch (e) { showErrorToast(apiError(e)); }
  };

  const remaining = (a: any) => {
    if (!isAboActive(a)) return <Badge tone="neutral">Terminé</Badge>;
    const d = daysUntil(a.dateFin) ?? 0;
    return <Badge tone={d <= 2 ? "danger" : d <= 7 ? "warning" : "success"}>{d <= 0 ? "Expire aujourd'hui" : `${d} jour${d > 1 ? "s" : ""}`}</Badge>;
  };

  return (
    <>
      <PageHeader title="Abonnements" subtitle="Tous les abonnements streaming des clients" actions={<Btn variant="ghost" onClick={refresh} loading={loading}><FiRefreshCw /> Actualiser</Btn>} />
      <DataTable
        rows={filtered}
        loading={loading}
        onRowClick={setDetail}
        searchPlaceholder="Client, email, compte, profil…"
        searchKeys={[(r) => r.utilisateur?.nom, (r) => r.utilisateur?.email, (r) => r.compte?.emailCompte, (r) => r.profil?.nomProfil, (r) => planOf(r)?.nom]}
        toolbar={<>
          <Segmented value={filter} onChange={setFilter} options={[
            { value: "actif", label: "Actifs", count: counts.actif },
            { value: "bientot", label: "Expirent bientôt", count: counts.bientot },
            { value: "inactif", label: "Terminés", count: counts.inactif },
            { value: "all", label: "Tous", count: counts.all },
          ]} />
          <select className="db-select-sm" value={platform} onChange={(e) => setPlatform(e.target.value)} aria-label="Plateforme">
            <option value="">Toutes plateformes</option>
            {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </>}
        columns={[
          { key: "u", header: "Client", render: (a) => <UserCell name={a.utilisateur?.nom} sub={a.utilisateur?.email} /> },
          { key: "f", header: "Formule", render: (a) => <><div className="db-cell-main">{planOf(a)?.nom || "—"}</div><div className="db-cell-sub">{planOf(a)?.plateforme || ""} · {a.nbEcran || 1} écran(s)</div></> },
          { key: "c", header: "Compte / Profil", render: (a) => <><div style={{ fontSize: ".82rem" }}>{a.compte?.emailCompte || "—"}</div><div className="db-cell-sub">{a.profil?.nomProfil || "—"} · PIN <span className="db-code">{a.profil?.pin || "—"}</span></div></> },
          { key: "d", header: "Période", render: (a) => <><div style={{ fontSize: ".82rem" }}>{dateFr(a.dateDebut)}</div><div className="db-cell-sub">→ {dateFr(a.dateFin)}</div></> },
          { key: "r", header: "Restant", render: remaining },
          {
            key: "x", header: "", align: "right", render: (a) => (
              <div className="db-actions">
                <IconAction title="Détails" onClick={() => setDetail(a)}><FiEye /></IconAction>
                {isAboActive(a) && <IconAction title="Terminer" tone="warn" onClick={() => terminer(a)}><FiStopCircle /></IconAction>}
                <IconAction title="Supprimer" tone="danger" onClick={() => supprimer(a)}><FiTrash2 /></IconAction>
              </div>
            ),
          },
        ]}
      />

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `Abonnement #${detail.id}` : ""}>
        {detail && (
          <div className="db-kv">
            <div><small>Client</small><span>{detail.utilisateur?.nom || "—"}</span></div>
            <div><small>Email</small><span>{detail.utilisateur?.email || "—"}</span></div>
            <div><small>Téléphone</small><span>{detail.utilisateur?.telephone || "—"}</span></div>
            <div><small>Statut</small><span>{remaining(detail)}</span></div>
            <div><small>Formule</small><span>{planOf(detail)?.nom} ({planOf(detail)?.plateforme})</span></div>
            <div><small>Prix / mois</small><span>{fcfa(planOf(detail)?.prix)}</span></div>
            <div><small>Compte</small><span>{detail.compte?.emailCompte || "—"}</span></div>
            <div><small>Mot de passe</small><span className="db-code">{detail.compte?.motDePasse || "—"}</span></div>
            <div><small>Profil</small><span>{detail.profil?.nomProfil || "—"}</span></div>
            <div><small>PIN</small><span className="db-code">{detail.profil?.pin || "—"}</span></div>
            <div><small>Début</small><span>{dateFr(detail.dateDebut)}</span></div>
            <div><small>Fin</small><span>{dateFr(detail.dateFin)}</span></div>
            <div style={{ gridColumn: "1 / -1" }}><small>Référence paiement</small><span className="db-code">{detail.referencePaiement || "—"}</span></div>
          </div>
        )}
      </Modal>
      {dialog}
    </>
  );
}

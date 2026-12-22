"use client";

import { useState } from "react";
import { FiRefreshCw, FiZap, FiCheck, FiCopy, FiGift, FiInfo } from "react-icons/fi";
import { PageHeader, Card, Btn, Alert, Badge, DataTable, StatCard } from "@/components/dashboard/ui";
import { dateFr, apiError } from "@/lib/format";
import { adminService } from "@/lib/services/admin";
import { showSuccessToast } from "@/components/toast-popup/Toastify";
import { useAdminList } from "../data";

const generate = () => {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let r = "";
  const bytes = new Uint8Array(6);
  (window.crypto || (window as any).msCrypto).getRandomValues(bytes);
  bytes.forEach((b) => { r += alphabet[b % alphabet.length]; });
  return `TC-${Date.now().toString().slice(-4)}-${r}`;
};

export default function AdminCodes() {
  const codes = useAdminList("/promo-codes");
  const history = useAdminList("/promo-codes/history");
  const users = useAdminList("/utilisateurs");
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [last, setLast] = useState("");

  const confirmCode = async () => {
    if (!code) { setError("Générez d'abord un code."); return; }
    setSaving(true); setError("");
    try {
      await adminService.createPromoCode({ code, pointsValue: 0.05 });
      setLast(code); setCode("");
      showSuccessToast("Code enregistré");
      codes.refresh(); history.refresh();
    } catch (e) { setError(apiError(e, "Erreur lors de l'enregistrement")); } finally { setSaving(false); }
  };

  const copy = (t: string) => { navigator.clipboard?.writeText(t); showSuccessToast("Code copié"); };
  const userLabel = (id: number) => { const u = users.rows.find((x) => x.id === id); return u ? (u.nom && u.nom !== "Non défini" ? u.nom : u.email) : `Client #${id}`; };
  const used = history.rows.filter((h) => (h.action || "").toLowerCase().includes("redeem") || h.utilisateurId || h.utilisateur_id);

  return (
    <>
      <PageHeader title="Codes fidélité" subtitle="Chaque code ajoute 0,05 point au client qui le saisit — un code n'est utilisable qu'une seule fois"
        actions={<Btn variant="ghost" onClick={() => { codes.refresh(); history.refresh(); }}><FiRefreshCw /> Actualiser</Btn>} />

      <div className="db-grid db-grid--3" style={{ marginBottom: 20 }}>
        <StatCard hero label="Codes disponibles" value={codes.rows.length} icon={<FiGift />} foot="Pas encore utilisés" />
        <StatCard label="Codes utilisés" value={used.length} icon={<FiCheck />} foot="Supprimés après usage, conservés dans l'historique" />
        <StatCard label="Clients avec réduction" value={users.rows.filter((u) => Number(u.points) >= 2).length} icon={<FiZap />} tone="info" foot="Partie entière des points ≥ 2" />
      </div>

      <div className="db-grid db-grid--main" style={{ marginBottom: 20 }}>
        <Card title="Générer un code" subtitle="1. Générez  2. Vérifiez  3. Confirmez pour l'enregistrer en base">
          {error && <Alert type="error">{error}</Alert>}
          {last && <Alert type="success">Code <b className="db-code">{last}</b> enregistré. <button className="tc-textlink" onClick={() => copy(last)}>Copier</button></Alert>}
          <div className="db-code-gen">
            <input className="tc-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Cliquez sur « Générer »" aria-label="Code" />
            <Btn variant="dark" onClick={() => { setCode(generate()); setError(""); setLast(""); }}><FiZap /> Générer</Btn>
            <Btn onClick={confirmCode} loading={saving} disabled={!code}><FiCheck /> Confirmer</Btn>
          </div>
        </Card>
        <Card title={<span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><FiInfo /> Règles de réduction</span>}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: ".85rem", color: "var(--tc-ink-2)", display: "grid", gap: 6 }}>
            <li>Chaque code = <b>+0,05 point</b>. 1 point = 1 %.</li>
            <li>Seule la <b>partie entière</b> compte (2,95 pts → 2 %), sans arrondi.</li>
            <li>Réduction active à partir de <b>2 %</b>.</li>
            <li>Chaque niveau (2 %, 3 %, …) est utilisable <b>5 fois</b> maximum.</li>
            <li>Remise = total × % ÷ 100, enregistrée dans la commande.</li>
          </ul>
        </Card>
      </div>

      <div className="db-grid db-grid--2">
        <DataTable
          rows={codes.rows}
          loading={codes.loading}
          pageSize={8}
          searchKeys={[(r) => r.code]}
          searchPlaceholder="Codes disponibles…"
          columns={[
            { key: "c", header: "Code disponible", render: (r) => <span className="db-code">{r.code}</span> },
            { key: "p", header: "Valeur", render: (r) => `+${Number(r.pointsValue || r.points_value || 0).toFixed(2)}` },
            { key: "d", header: "Créé le", render: (r) => dateFr(r.createdAt, true) },
            { key: "x", header: "", align: "right", render: (r) => <button className="db-icon-action" title="Copier" onClick={() => copy(r.code)}><FiCopy /></button> },
          ]}
        />
        <DataTable
          rows={history.rows}
          loading={history.loading}
          pageSize={8}
          searchKeys={[(r) => r.code, (r) => r.action]}
          searchPlaceholder="Historique…"
          columns={[
            { key: "a", header: "Action", render: (h) => <Badge tone={h.utilisateurId || h.utilisateur_id ? "success" : "info"}>{h.action}</Badge> },
            { key: "c", header: "Code", render: (h) => <span className="db-code">{h.code}</span> },
            { key: "w", header: "Par", render: (h) => (h.utilisateurId || h.utilisateur_id ? userLabel(h.utilisateurId || h.utilisateur_id) : h.adminId || h.admin_id ? `Admin #${h.adminId || h.admin_id}` : "—") },
            { key: "p", header: "Points", render: (h) => (h.pointsAdded || h.points_added ? `+${Number(h.pointsAdded || h.points_added).toFixed(2)}` : "—") },
            { key: "d", header: "Date", render: (h) => dateFr(h.createdAt, true) },
          ]}
        />
      </div>
    </>
  );
}

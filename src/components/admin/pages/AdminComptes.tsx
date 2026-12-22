"use client";

import { useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiCopy } from "react-icons/fi";
import { PageHeader, DataTable, Btn, Badge, IconAction, Modal, Input, Select, Alert, useConfirm } from "@/components/dashboard/ui";
import { dateFr, daysUntil, apiError } from "@/lib/format";
import { PLATFORMS } from "@/lib/brand";
import { adminService } from "@/lib/services/admin";
import { showErrorToast, showSuccessToast } from "@/components/toast-popup/Toastify";
import { useAdminList } from "../data";

const empty = { emailCompte: "", motDePasse: "", plateforme: "Netflix", nbUtilisateurs: "0", dateExpiration: "" };

export default function AdminComptes() {
  const { rows, loading, refresh } = useAdminList("/comptes");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { confirm, dialog } = useConfirm();
  const set = (k: string) => (v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  const openEdit = (c: any) => {
    setEditing(c);
    setForm({
      emailCompte: c.emailCompte || c.email_compte || "", motDePasse: c.motDePasse || c.mot_de_passe || "", plateforme: c.plateforme || "Netflix",
      nbUtilisateurs: String(c.nbUtilisateurs ?? c.nb_utilisateurs ?? 0), dateExpiration: (c.dateExpiration || c.date_expiration || "").substring(0, 10),
    });
    setError(""); setOpen(true);
  };

  const save = async () => {
    if (!form.emailCompte || !form.motDePasse) { setError("Email et mot de passe obligatoires."); return; }
    setSaving(true); setError("");
    const payload = { ...form, nbUtilisateurs: Number(form.nbUtilisateurs), dateExpiration: form.dateExpiration || undefined };
    try {
      if (editing) await adminService.updateCompte(editing.id, payload); else await adminService.createCompte(payload);
      showSuccessToast(editing ? "Compte mis à jour" : "Compte créé"); setOpen(false); refresh();
    } catch (e) { setError(apiError(e)); } finally { setSaving(false); }
  };

  const remove = async (c: any) => {
    if (!(await confirm({ title: "Supprimer ce compte ?", text: c.emailCompte, danger: true, confirmLabel: "Supprimer" }))) return;
    try { await adminService.deleteCompte(c.id); showSuccessToast("Compte supprimé"); refresh(); } catch (e) { showErrorToast(apiError(e)); }
  };

  const copy = (t: string) => { navigator.clipboard?.writeText(t); showSuccessToast("Copié"); };

  return (
    <>
      <PageHeader title="Comptes streaming" subtitle="Comptes partagés (max. 8 utilisateurs, 5 profils par compte)" actions={<Btn onClick={() => { setEditing(null); setForm(empty); setError(""); setOpen(true); }}><FiPlus /> Nouveau compte</Btn>} />
      <DataTable
        rows={rows}
        loading={loading}
        searchKeys={[(r) => r.emailCompte, (r) => r.plateforme]}
        columns={[
          { key: "e", header: "Compte", render: (c) => <><div className="db-cell-main">{c.emailCompte || c.email_compte}</div><div className="db-cell-sub">#{c.id}</div></> },
          { key: "m", header: "Mot de passe", render: (c) => <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><span className="db-code">{c.motDePasse || c.mot_de_passe || "•••"}</span><IconAction title="Copier" onClick={() => copy(c.motDePasse || "")}><FiCopy /></IconAction></span> },
          { key: "p", header: "Plateforme", render: (c) => <Badge tone="primary" plain>{c.plateforme}</Badge> },
          {
            key: "u", header: "Occupation", render: (c) => {
              const n = Number(c.nbUtilisateurs ?? c.nb_utilisateurs ?? 0);
              return <div style={{ minWidth: 120 }}><div style={{ fontSize: ".8rem", fontWeight: 700, marginBottom: 4 }}>{n} / 8</div><div className="db-progress"><span style={{ width: `${Math.min(100, (n / 8) * 100)}%` }} /></div></div>;
            },
          },
          {
            key: "x", header: "Expiration", render: (c) => {
              const d = daysUntil(c.dateExpiration || c.date_expiration);
              if (d === null) return "—";
              return <><div style={{ fontSize: ".82rem" }}>{dateFr(c.dateExpiration || c.date_expiration)}</div>{d <= 7 && <Badge tone={d < 0 ? "danger" : "warning"}>{d < 0 ? "Expiré" : `${d} j`}</Badge>}</>;
            },
          },
          { key: "a", header: "", align: "right", render: (c) => <div className="db-actions"><IconAction title="Modifier" onClick={() => openEdit(c)}><FiEdit2 /></IconAction><IconAction title="Supprimer" tone="danger" onClick={() => remove(c)}><FiTrash2 /></IconAction></div> },
        ]}
      />
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Modifier le compte" : "Nouveau compte"}
        footer={<><Btn variant="ghost" onClick={() => setOpen(false)}>Annuler</Btn><Btn onClick={save} loading={saving}>{editing ? "Enregistrer" : "Créer"}</Btn></>}>
        {error && <Alert type="error">{error}</Alert>}
        <div className="db-form-grid">
          <Input label="Email du compte *" type="email" value={form.emailCompte} onValue={set("emailCompte")} placeholder="compte@exemple.com" />
          <Input label="Mot de passe *" value={form.motDePasse} onValue={set("motDePasse")} />
          <Select label="Plateforme *" value={form.plateforme} onValue={set("plateforme")} options={PLATFORMS.filter((p) => p !== "Pack").map((p) => ({ value: p, label: p }))} />
          <Input label="Nombre d'utilisateurs" type="number" min={0} max={8} value={form.nbUtilisateurs} onValue={set("nbUtilisateurs")} />
          <Input label="Date d'expiration" full type="date" value={form.dateExpiration} onValue={set("dateExpiration")} />
        </div>
      </Modal>
      {dialog}
    </>
  );
}

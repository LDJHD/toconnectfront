"use client";

import { useState } from "react";
import { FiPlus, FiEdit2, FiTrash2 } from "react-icons/fi";
import { PageHeader, DataTable, Btn, Badge, IconAction, Modal, Input, Select, Alert, useConfirm } from "@/components/dashboard/ui";
import { apiError } from "@/lib/format";
import { adminService } from "@/lib/services/admin";
import { showErrorToast, showSuccessToast } from "@/components/toast-popup/Toastify";
import { useAdminList } from "../data";

const empty = { nomProfil: "", pin: "", nbAbonnes: "0", compteId: "" };

export default function AdminProfils() {
  const { rows, loading, refresh } = useAdminList("/profils");
  const { rows: comptes } = useAdminList("/comptes");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [compteFilter, setCompteFilter] = useState("");
  const { confirm, dialog } = useConfirm();
  const set = (k: string) => (v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  const compteOf = (p: any) => p.compte || comptes.find((c) => c.id === (p.compteId || p.compte_id));
  const filtered = compteFilter ? rows.filter((p) => String(p.compteId || p.compte_id) === compteFilter) : rows;

  const save = async () => {
    if (!form.nomProfil || !form.pin) { setError("Nom du profil et PIN obligatoires."); return; }
    if (!/^\d{4,6}$/.test(form.pin)) { setError("Le PIN doit contenir 4 à 6 chiffres."); return; }
    if (!editing && !form.compteId) { setError("Choisissez un compte."); return; }
    setSaving(true); setError("");
    const payload: any = { nomProfil: form.nomProfil, pin: form.pin, nbAbonnes: Number(form.nbAbonnes) };
    if (form.compteId) payload.compteId = Number(form.compteId);
    try {
      if (editing) await adminService.updateProfil(editing.id, payload); else await adminService.createProfil(payload);
      showSuccessToast(editing ? "Profil mis à jour" : "Profil créé"); setOpen(false); refresh();
    } catch (e) { setError(apiError(e)); } finally { setSaving(false); }
  };

  const remove = async (p: any) => {
    if (!(await confirm({ title: "Supprimer ce profil ?", text: p.nomProfil, danger: true, confirmLabel: "Supprimer" }))) return;
    try { await adminService.deleteProfil(p.id); showSuccessToast("Profil supprimé"); refresh(); } catch (e) { showErrorToast(apiError(e)); }
  };

  return (
    <>
      <PageHeader title="Profils & codes PIN" subtitle="Profils des comptes streaming (2 abonnés max. par profil)" actions={<Btn onClick={() => { setEditing(null); setForm(empty); setError(""); setOpen(true); }}><FiPlus /> Nouveau profil</Btn>} />
      <DataTable
        rows={filtered}
        loading={loading}
        searchKeys={[(r) => r.nomProfil, (r) => compteOf(r)?.emailCompte, (r) => r.pin]}
        toolbar={
          <select className="db-select-sm" value={compteFilter} onChange={(e) => setCompteFilter(e.target.value)} aria-label="Filtrer par compte">
            <option value="">Tous les comptes</option>
            {comptes.map((c) => <option key={c.id} value={c.id}>{c.emailCompte} ({c.plateforme})</option>)}
          </select>
        }
        columns={[
          { key: "n", header: "Profil", render: (p) => <div className="db-cell-main">{p.nomProfil || p.nom_profil}</div> },
          { key: "c", header: "Compte", render: (p) => <><div style={{ fontSize: ".84rem" }}>{compteOf(p)?.emailCompte || "—"}</div><div className="db-cell-sub">{compteOf(p)?.plateforme || ""}</div></> },
          { key: "p", header: "PIN", render: (p) => <span className="db-code">{p.pin || "—"}</span> },
          { key: "a", header: "Abonnés", render: (p) => { const n = Number(p.nbAbonnes ?? p.nb_abonnes ?? 0); return <Badge tone={n >= 2 ? "danger" : n === 1 ? "warning" : "success"}>{n} / 2</Badge>; } },
          { key: "x", header: "", align: "right", render: (p) => <div className="db-actions"><IconAction title="Modifier" onClick={() => { setEditing(p); setForm({ nomProfil: p.nomProfil || "", pin: p.pin || "", nbAbonnes: String(p.nbAbonnes ?? 0), compteId: String(p.compteId || p.compte_id || "") }); setError(""); setOpen(true); }}><FiEdit2 /></IconAction><IconAction title="Supprimer" tone="danger" onClick={() => remove(p)}><FiTrash2 /></IconAction></div> },
        ]}
      />
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Modifier le profil" : "Nouveau profil"}
        footer={<><Btn variant="ghost" onClick={() => setOpen(false)}>Annuler</Btn><Btn onClick={save} loading={saving}>{editing ? "Enregistrer" : "Créer"}</Btn></>}>
        {error && <Alert type="error">{error}</Alert>}
        <div className="db-form-grid">
          <Select label="Compte *" full value={form.compteId} onValue={set("compteId")} options={[{ value: "", label: "— Choisir un compte —" }, ...comptes.map((c) => ({ value: c.id, label: `${c.emailCompte} (${c.plateforme})` }))]} />
          <Input label="Nom du profil *" value={form.nomProfil} onValue={set("nomProfil")} placeholder="Profil 1" />
          <Input label="PIN (4 à 6 chiffres) *" value={form.pin} onValue={(v) => set("pin")(v.replace(/\D/g, "").slice(0, 6))} placeholder="0001" />
          <Input label="Nombre d'abonnés" type="number" min={0} max={2} value={form.nbAbonnes} onValue={set("nbAbonnes")} />
        </div>
      </Modal>
      {dialog}
    </>
  );
}

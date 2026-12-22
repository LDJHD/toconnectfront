"use client";

import { useRef, useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiImage } from "react-icons/fi";
import { PageHeader, DataTable, Btn, Badge, IconAction, Modal, Input, Select, Textarea, Alert, useConfirm } from "@/components/dashboard/ui";
import { fcfa, apiError } from "@/lib/format";
import { BACKEND_URL } from "@/lib/api";
import { PLATFORMS, PLATFORM_IMAGES } from "@/lib/brand";
import { adminService } from "@/lib/services/admin";
import { showErrorToast, showSuccessToast } from "@/components/toast-popup/Toastify";
import { useAdminList } from "../data";

const empty = { nom: "", plateforme: "Netflix", prix: "", nombreEcran: "1", description: "", composition: "" };

export default function AdminFormules() {
  const { rows, loading, refresh } = useAdminList("/type_comptes");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { confirm, dialog } = useConfirm();

  const set = (k: string) => (v: string) => setForm((f: any) => ({ ...f, [k]: v }));
  const img = (tc: any) => (tc.image ? `${BACKEND_URL}/${tc.image}` : PLATFORM_IMAGES[tc.plateforme] || null);

  const openNew = () => { setEditing(null); setForm(empty); setFile(null); setPreview(null); setError(""); setOpen(true); };
  const openEdit = (tc: any) => {
    setEditing(tc);
    setForm({ nom: tc.nom || "", plateforme: tc.plateforme || "Netflix", prix: String(tc.prix || ""), nombreEcran: String(tc.nombreEcran || tc.nombre_ecran || 1), description: tc.description || "", composition: tc.composition || "" });
    setFile(null); setPreview(tc.image ? `${BACKEND_URL}/${tc.image}` : null); setError(""); setOpen(true);
  };

  const save = async () => {
    if (!form.nom.trim() || !form.prix) { setError("Le nom et le prix sont obligatoires."); return; }
    setSaving(true); setError("");
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    if (file) fd.append("image", file);
    try {
      if (editing) await adminService.updateTypeCompte(editing.id, fd); else await adminService.createTypeCompte(fd);
      showSuccessToast(editing ? "Formule mise à jour" : "Formule créée");
      setOpen(false); refresh();
    } catch (e) { setError(apiError(e)); } finally { setSaving(false); }
  };

  const remove = async (tc: any) => {
    if (!(await confirm({ title: "Supprimer la formule ?", text: `« ${tc.nom} » ne sera plus proposée aux clients.`, danger: true, confirmLabel: "Supprimer" }))) return;
    try { await adminService.deleteTypeCompte(tc.id); showSuccessToast("Formule supprimée"); refresh(); } catch (e) { showErrorToast(apiError(e)); }
  };

  return (
    <>
      <PageHeader title="Formules d'abonnement" subtitle="Les offres streaming affichées sur le site" actions={<Btn onClick={openNew}><FiPlus /> Nouvelle formule</Btn>} />
      <DataTable
        rows={rows}
        loading={loading}
        searchKeys={[(r) => r.nom, (r) => r.plateforme]}
        columns={[
          { key: "i", header: "", width: 70, render: (tc) => img(tc) ? <img className="db-thumb" src={img(tc)!} alt="" /> : <span className="db-thumb"><FiImage /></span> },
          { key: "n", header: "Formule", render: (tc) => <><div className="db-cell-main">{tc.nom}</div><div className="db-cell-sub" style={{ maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis" }}>{tc.description || "—"}</div></> },
          { key: "p", header: "Plateforme", render: (tc) => <Badge tone="primary" plain>{tc.plateforme}</Badge> },
          { key: "e", header: "Écrans", render: (tc) => tc.nombreEcran || tc.nombre_ecran || 1 },
          { key: "x", header: "Prix / mois", render: (tc) => <span className="db-cell-main">{fcfa(tc.prix)}</span> },
          { key: "a", header: "", align: "right", render: (tc) => <div className="db-actions"><IconAction title="Modifier" onClick={() => openEdit(tc)}><FiEdit2 /></IconAction><IconAction title="Supprimer" tone="danger" onClick={() => remove(tc)}><FiTrash2 /></IconAction></div> },
        ]}
      />

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Modifier la formule" : "Nouvelle formule"}
        footer={<><Btn variant="ghost" onClick={() => setOpen(false)}>Annuler</Btn><Btn onClick={save} loading={saving}>{editing ? "Enregistrer" : "Créer la formule"}</Btn></>}>
        {error && <Alert type="error">{error}</Alert>}
        <div className="db-form-grid">
          <Input label="Nom *" value={form.nom} onValue={set("nom")} placeholder="Ex : Netflix Standard" />
          <Select label="Plateforme *" value={form.plateforme} onValue={set("plateforme")} options={PLATFORMS.map((p) => ({ value: p, label: p }))} />
          <Input label="Prix par mois (F) *" type="number" min={0} value={form.prix} onValue={set("prix")} placeholder="2500" />
          <Input label="Nombre d'écrans" type="number" min={1} value={form.nombreEcran} onValue={set("nombreEcran")} />
          <Input label="Composition" full value={form.composition} onValue={set("composition")} placeholder="Optionnel (ex : packs multi-plateformes)" />
          <Textarea label="Description" full value={form.description} onValue={set("description")} placeholder="Ce que comprend la formule" />
        </div>
        <label className="tc-label">Image</label>
        <div className="db-upload">
          {preview && <div className="db-upload__item"><img src={preview} alt="" /></div>}
          <button type="button" className="db-upload__add" onClick={() => fileRef.current?.click()}><FiImage size={18} />{preview ? "Changer" : "Ajouter"}</button>
          <input ref={fileRef} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); setPreview(URL.createObjectURL(f)); } }} />
        </div>
      </Modal>
      {dialog}
    </>
  );
}

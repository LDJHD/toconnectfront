"use client";

import { useRef, useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiFolder } from "react-icons/fi";
import { PageHeader, DataTable, Btn, Badge, IconAction, Modal, Input, Textarea, Alert, useConfirm } from "@/components/dashboard/ui";
import { apiError } from "@/lib/format";
import { BACKEND_URL } from "@/lib/api";
import { categoriesService } from "@/lib/services/categories";
import { showErrorToast, showSuccessToast } from "@/components/toast-popup/Toastify";
import { useAdminList } from "../data";

export default function AdminCategories() {
  const { rows, loading, refresh } = useAdminList("/categories/all");
  const { rows: articles } = useAdminList("/articles/admin");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [actif, setActif] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { confirm, dialog } = useConfirm();

  const img = (c: any) => (c.image ? (c.image.startsWith("http") ? c.image : `${BACKEND_URL}${c.image.startsWith("/") ? "" : "/"}${c.image}`) : null);

  const openForm = (c?: any) => {
    setEditing(c || null); setNom(c?.nom || ""); setDescription(c?.description || ""); setActif(c ? c.actif !== false : true);
    setFile(null); setPreview(c ? img(c) : null); setError(""); setOpen(true);
  };

  const save = async () => {
    if (nom.trim().length < 2) { setError("Le nom doit contenir au moins 2 caractères."); return; }
    setSaving(true); setError("");
    const fd = new FormData();
    fd.append("nom", nom.trim());
    if (description.trim()) fd.append("description", description.trim());
    if (editing) fd.append("actif", actif ? "true" : "false");
    if (file) fd.append("image", file);
    try {
      if (editing) await categoriesService.update(editing.id, fd); else await categoriesService.create(fd);
      showSuccessToast(editing ? "Catégorie mise à jour" : "Catégorie créée"); setOpen(false); refresh();
    } catch (e) { setError(apiError(e)); } finally { setSaving(false); }
  };

  const remove = async (c: any) => {
    if (!(await confirm({ title: "Supprimer la catégorie ?", text: `« ${c.nom} »`, danger: true, confirmLabel: "Supprimer" }))) return;
    try { await categoriesService.delete(c.id); showSuccessToast("Catégorie supprimée"); refresh(); } catch (e) { showErrorToast(apiError(e)); }
  };

  return (
    <>
      <PageHeader title="Catégories" subtitle="Organisation du catalogue de la boutique" actions={<Btn onClick={() => openForm()}><FiPlus /> Nouvelle catégorie</Btn>} />
      <DataTable
        rows={rows}
        loading={loading}
        searchKeys={[(r) => r.nom]}
        columns={[
          { key: "i", header: "", width: 70, render: (c) => img(c) ? <img className="db-thumb" src={img(c)!} alt="" /> : <span className="db-thumb"><FiFolder /></span> },
          { key: "n", header: "Catégorie", render: (c) => <><div className="db-cell-main">{c.nom}</div><div className="db-cell-sub">{c.slug}</div></> },
          { key: "s", header: "Sous-catégories", render: (c) => (c.sousCategories || []).map((s: any) => s.nom).join(", ") || "—" },
          { key: "a", header: "Articles", render: (c) => articles.filter((a) => a.categoryId === c.id).length },
          { key: "v", header: "Statut", render: (c) => <Badge tone={c.actif !== false ? "success" : "neutral"}>{c.actif !== false ? "Active" : "Masquée"}</Badge> },
          { key: "x", header: "", align: "right", render: (c) => <div className="db-actions"><IconAction title="Modifier" onClick={() => openForm(c)}><FiEdit2 /></IconAction><IconAction title="Supprimer" tone="danger" onClick={() => remove(c)}><FiTrash2 /></IconAction></div> },
        ]}
      />
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Modifier la catégorie" : "Nouvelle catégorie"}
        footer={<><Btn variant="ghost" onClick={() => setOpen(false)}>Annuler</Btn><Btn onClick={save} loading={saving}>{editing ? "Enregistrer" : "Créer"}</Btn></>}>
        {error && <Alert type="error">{error}</Alert>}
        <Input label="Nom *" value={nom} onValue={setNom} placeholder="Ex : Cosmétique" />
        <Textarea label="Description" value={description} onValue={setDescription} />
        {editing && <label className="db-check" style={{ marginBottom: 16 }}><input type="checkbox" checked={actif} onChange={(e) => setActif(e.target.checked)} /> Visible sur le site</label>}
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

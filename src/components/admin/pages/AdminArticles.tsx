"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiX, FiStar } from "react-icons/fi";
import { PageHeader, DataTable, Btn, Badge, IconAction, Modal, Input, Select, Textarea, Alert, useConfirm, Segmented } from "@/components/dashboard/ui";
import { fcfa, apiError, articleImage, asList } from "@/lib/format";
import { BACKEND_URL } from "@/lib/api";
import { articlesService } from "@/lib/services/articles";
import { categoriesService } from "@/lib/services/categories";
import { showErrorToast, showSuccessToast } from "@/components/toast-popup/Toastify";
import { useAdminList } from "../data";

type Img = { url: string; file?: File; id?: number; fromServer?: boolean };
const empty = { nom: "", description: "", prix: "", prixPromo: "", categoryId: "", sousCategoryId: "", stock: "0", enVedette: false, actif: true };

export default function AdminArticles() {
  const { rows, loading, refresh } = useAdminList("/articles/admin");
  const { rows: categories } = useAdminList("/categories/all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);
  const [images, setImages] = useState<Img[]>([]);
  const [deleted, setDeleted] = useState<number[]>([]);
  const [sousCats, setSousCats] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [cat, setCat] = useState("");
  const [state, setState] = useState<"all" | "actif" | "inactif" | "stock">("all");
  const filesRef = useRef<HTMLInputElement>(null);
  const { confirm, dialog } = useConfirm();
  const set = (k: string) => (v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!form.categoryId) { setSousCats([]); return; }
    categoriesService.getSousCategories(Number(form.categoryId)).then((r) => setSousCats(asList(r))).catch(() => setSousCats([]));
  }, [form.categoryId]);

  const filtered = useMemo(() => rows.filter((a) => {
    if (cat && String(a.categoryId) !== cat) return false;
    if (state === "actif" && a.actif === false) return false;
    if (state === "inactif" && a.actif !== false) return false;
    if (state === "stock" && Number(a.stock) > 3) return false;
    return true;
  }), [rows, cat, state]);

  const openNew = () => { setEditing(null); setForm(empty); setImages([]); setDeleted([]); setError(""); setOpen(true); };
  const openEdit = (a: any) => {
    setEditing(a);
    setForm({
      nom: a.nom || "", description: a.description || "", prix: String(a.prix || ""), prixPromo: a.prixPromo ? String(a.prixPromo) : "",
      categoryId: String(a.categoryId || ""), sousCategoryId: a.sousCategoryId ? String(a.sousCategoryId) : "", stock: String(a.stock ?? 0),
      enVedette: !!a.enVedette, actif: a.actif !== false,
    });
    setImages((a.images || []).map((i: any) => ({ url: `${BACKEND_URL}${i.imageUrl || i.image_url}`, id: i.id, fromServer: true })));
    setDeleted([]); setError(""); setOpen(true);
  };

  const removeImg = (idx: number) => {
    const img = images[idx];
    if (img.fromServer && img.id) setDeleted((d) => [...d, img.id!]);
    setImages((list) => list.filter((_, i) => i !== idx));
  };

  const save = async () => {
    if (!form.nom.trim() || !form.prix || !form.categoryId) { setError("Nom, prix et catégorie sont obligatoires."); return; }
    if (form.prixPromo && Number(form.prixPromo) >= Number(form.prix)) { setError("Le prix promo doit être inférieur au prix normal."); return; }
    setSaving(true); setError("");
    try {
      for (const id of deleted) { try { await articlesService.deleteImage(id); } catch { /* déjà supprimée */ } }
      const fd = new FormData();
      fd.append("nom", form.nom.trim()); fd.append("prix", form.prix); fd.append("categoryId", form.categoryId); fd.append("stock", form.stock || "0");
      if (form.description.trim()) fd.append("description", form.description.trim());
      if (form.prixPromo) fd.append("prixPromo", form.prixPromo);
      if (form.sousCategoryId) fd.append("sousCategoryId", form.sousCategoryId);
      fd.append("enVedette", form.enVedette ? "true" : "false");
      if (editing) fd.append("actif", form.actif ? "true" : "false");
      images.filter((i) => i.file).forEach((i) => fd.append("images", i.file!));
      if (editing) await articlesService.update(editing.id, fd); else await articlesService.create(fd);
      showSuccessToast(editing ? "Article mis à jour" : "Article créé"); setOpen(false); refresh();
    } catch (e) { setError(apiError(e)); } finally { setSaving(false); }
  };

  const remove = async (a: any) => {
    if (!(await confirm({ title: "Supprimer l'article ?", text: `« ${a.nom} » et ses images seront supprimés.`, danger: true, confirmLabel: "Supprimer" }))) return;
    try { await articlesService.delete(a.id); showSuccessToast("Article supprimé"); refresh(); } catch (e) { showErrorToast(apiError(e)); }
  };

  return (
    <>
      <PageHeader title="Articles" subtitle={`${rows.length} produits au catalogue`} actions={<Btn onClick={openNew}><FiPlus /> Nouvel article</Btn>} />
      <DataTable
        rows={filtered}
        loading={loading}
        onRowClick={openEdit}
        searchKeys={[(r) => r.nom, (r) => r.category?.nom]}
        toolbar={<>
          <Segmented value={state} onChange={setState} options={[
            { value: "all", label: "Tous", count: rows.length },
            { value: "actif", label: "En ligne", count: rows.filter((a) => a.actif !== false).length },
            { value: "inactif", label: "Masqués", count: rows.filter((a) => a.actif === false).length },
            { value: "stock", label: "Stock faible", count: rows.filter((a) => Number(a.stock) <= 3).length },
          ]} />
          <select className="db-select-sm" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Catégorie">
            <option value="">Toutes catégories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </>}
        columns={[
          { key: "i", header: "", width: 70, render: (a) => <img className="db-thumb" src={articleImage(a)} alt="" /> },
          { key: "n", header: "Article", render: (a) => <><div className="db-cell-main" style={{ whiteSpace: "normal", maxWidth: 280 }}>{a.nom}{a.enVedette && <FiStar style={{ color: "#d97706", marginLeft: 6 }} title="En vedette" />}</div><div className="db-cell-sub">{a.category?.nom || "—"}{a.sousCategory?.nom ? ` · ${a.sousCategory.nom}` : ""}</div></> },
          { key: "p", header: "Prix", render: (a) => a.prixPromo ? <><div className="db-cell-main">{fcfa(a.prixPromo)}</div><div className="db-cell-sub"><s>{fcfa(a.prix)}</s></div></> : <span className="db-cell-main">{fcfa(a.prix)}</span> },
          { key: "s", header: "Stock", render: (a) => { const s = Number(a.stock); return <Badge tone={s <= 0 ? "danger" : s <= 3 ? "warning" : "success"}>{s <= 0 ? "Rupture" : `${s} en stock`}</Badge>; } },
          { key: "v", header: "Visibilité", render: (a) => <Badge tone={a.actif !== false ? "success" : "neutral"}>{a.actif !== false ? "En ligne" : "Masqué"}</Badge> },
          { key: "x", header: "", align: "right", render: (a) => <div className="db-actions"><IconAction title="Modifier" onClick={() => openEdit(a)}><FiEdit2 /></IconAction><IconAction title="Supprimer" tone="danger" onClick={() => remove(a)}><FiTrash2 /></IconAction></div> },
        ]}
      />

      <Modal open={open} onClose={() => setOpen(false)} size="lg" title={editing ? "Modifier l'article" : "Nouvel article"}
        footer={<><Btn variant="ghost" onClick={() => setOpen(false)}>Annuler</Btn><Btn onClick={save} loading={saving}>{editing ? "Enregistrer" : "Créer l'article"}</Btn></>}>
        {error && <Alert type="error">{error}</Alert>}
        <div className="db-form-grid">
          <Input label="Nom *" full value={form.nom} onValue={set("nom")} placeholder="Nom du produit" />
          <Select label="Catégorie *" value={form.categoryId} onValue={(v) => setForm((f: any) => ({ ...f, categoryId: v, sousCategoryId: "" }))}
            options={[{ value: "", label: "— Choisir —" }, ...categories.map((c) => ({ value: c.id, label: c.nom }))]} />
          <Select label="Sous-catégorie" value={form.sousCategoryId} onValue={set("sousCategoryId")} disabled={!sousCats.length}
            options={[{ value: "", label: sousCats.length ? "— Aucune —" : "Aucune disponible" }, ...sousCats.map((s) => ({ value: s.id, label: s.nom }))]} />
          <Input label="Prix (F) *" type="number" min={0} value={form.prix} onValue={set("prix")} placeholder="5000" />
          <Input label="Prix promo (F)" type="number" min={0} value={form.prixPromo} onValue={set("prixPromo")} placeholder="Optionnel" />
          <Input label="Stock" type="number" min={0} value={form.stock} onValue={set("stock")} />
          <div className="tc-field" style={{ display: "flex", gap: 20, alignItems: "center", paddingTop: 26 }}>
            <label className="db-check"><input type="checkbox" checked={form.enVedette} onChange={(e) => set("enVedette")(e.target.checked)} /> En vedette (accueil)</label>
            {editing && <label className="db-check"><input type="checkbox" checked={form.actif} onChange={(e) => set("actif")(e.target.checked)} /> En ligne</label>}
          </div>
          <Textarea label="Description" full rows={4} value={form.description} onValue={set("description")} placeholder="Matière, taille, conditionnement…" />
        </div>
        <label className="tc-label">Images (la première est l'image principale)</label>
        <div className="db-upload">
          {images.map((img, i) => (
            <div key={i} className="db-upload__item">
              <img src={img.url} alt="" />
              <button type="button" onClick={() => removeImg(i)} aria-label="Retirer"><FiX /></button>
              {i === 0 && <span>Principale</span>}
            </div>
          ))}
          <button type="button" className="db-upload__add" onClick={() => filesRef.current?.click()}><FiImage size={18} />Ajouter</button>
          <input ref={filesRef} type="file" multiple hidden accept="image/jpeg,image/png,image/webp"
            onChange={(e) => { const files = Array.from(e.target.files || []); setImages((l) => [...l, ...files.map((f) => ({ url: URL.createObjectURL(f), file: f }))]); e.target.value = ""; }} />
        </div>
      </Modal>
      {dialog}
    </>
  );
}

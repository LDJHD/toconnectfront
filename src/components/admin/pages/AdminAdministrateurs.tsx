"use client";

import { useState } from "react";
import { FiPlus } from "react-icons/fi";
import { PageHeader, DataTable, Btn, Modal, Input, Alert, UserCell, Badge } from "@/components/dashboard/ui";
import { dateFr, apiError } from "@/lib/format";
import { adminService } from "@/lib/services/admin";
import { getAdminSession } from "@/lib/session";
import { showSuccessToast } from "@/components/toast-popup/Toastify";
import { useAdminList } from "../data";

export default function AdminAdministrateurs() {
  const { rows, loading, refresh } = useAdminList("/admins");
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const me = getAdminSession()?.admin;

  const create = async () => {
    if (!email.includes("@")) { setError("Email invalide."); return; }
    if (password.length < 6) { setError("Le mot de passe doit contenir au moins 6 caractères."); return; }
    if (password !== confirmPwd) { setError("Les mots de passe ne correspondent pas."); return; }
    setSaving(true); setError("");
    try {
      await adminService.createAdmin({ email, motDePasse: password });
      showSuccessToast("Administrateur créé");
      setOpen(false); setEmail(""); setPassword(""); setConfirmPwd(""); refresh();
    } catch (e) { setError(apiError(e)); } finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader title="Administrateurs" subtitle="Personnes ayant accès à ce tableau de bord" actions={<Btn onClick={() => { setError(""); setOpen(true); }}><FiPlus /> Ajouter un admin</Btn>} />
      <DataTable
        rows={rows}
        loading={loading}
        searchKeys={[(r) => r.email, (r) => r.nom]}
        columns={[
          { key: "u", header: "Administrateur", render: (a) => <UserCell name={a.nom || a.email?.split("@")[0]} sub={a.email} /> },
          { key: "r", header: "", render: (a) => (me && (a.id === me.id || a.email === me.email) ? <Badge tone="primary">Vous</Badge> : null) },
          { key: "d", header: "Ajouté le", render: (a) => dateFr(a.createdAt) },
        ]}
      />
      <Modal open={open} onClose={() => setOpen(false)} size="sm" title="Nouvel administrateur"
        footer={<><Btn variant="ghost" onClick={() => setOpen(false)}>Annuler</Btn><Btn onClick={create} loading={saving}>Créer</Btn></>}>
        {error && <Alert type="error">{error}</Alert>}
        <Input label="Email" type="email" value={email} onValue={setEmail} placeholder="admin@toconnect.com" />
        <Input label="Mot de passe" type="password" value={password} onValue={setPassword} placeholder="6 caractères minimum" />
        <Input label="Confirmer le mot de passe" type="password" value={confirmPwd} onValue={setConfirmPwd} />
      </Modal>
    </>
  );
}

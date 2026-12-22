"use client";

import { useEffect, useState } from "react";
import { FiSave, FiMail, FiLock } from "react-icons/fi";
import { PageHeader, Card, Btn, Input, Alert } from "@/components/dashboard/ui";
import { meService } from "@/lib/services/me";
import { apiError, dateFr } from "@/lib/format";
import { updateStoredUser } from "@/lib/session";
import { showSuccessToast } from "@/components/toast-popup/Toastify";
import { useCompte } from "./CompteShell";

const clean = (v?: string) => (v && v !== "Non défini" ? v : "");

export default function CompteProfil() {
  const { me, refreshMe } = useCompte();
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { setNom(clean(me?.nom)); setTelephone(clean(me?.telephone)); }, [me?.nom, me?.telephone]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nom.trim().length < 2) return setError("Indiquez votre nom complet.");
    if (telephone.replace(/\D/g, "").length < 8) return setError("Numéro de téléphone invalide (8 chiffres minimum).");
    setBusy(true); setError("");
    try {
      const res = await meService.update({ nom: nom.trim(), telephone: telephone.trim() });
      updateStoredUser(res.data?.utilisateur || { nom, telephone });
      showSuccessToast("Profil mis à jour");
      refreshMe();
    } catch (err) { setError(apiError(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Mon profil" subtitle="Ces informations pré-remplissent vos commandes et souscriptions" />
      <div className="db-grid db-grid--main">
        <Card title="Informations personnelles">
          {error && <Alert type="error">{error}</Alert>}
          <form onSubmit={save}>
            <div className="db-form-grid">
              <Input label="Nom complet" value={nom} onValue={setNom} placeholder="Prénom Nom" autoComplete="name" />
              <Input label="Téléphone / WhatsApp" value={telephone} onValue={setTelephone} placeholder="+229 XX XX XX XX" autoComplete="tel" />
              <Input label="Adresse email" full value={me?.email || ""} disabled hint="L'email sert à vous connecter et ne peut pas être modifié." />
            </div>
            <Btn type="submit" loading={busy}><FiSave /> Enregistrer</Btn>
          </form>
        </Card>
        <Card title="Sécurité du compte">
          <ul className="db-list" style={{ margin: "-20px" }}>
            <li><span className="db-list__ico"><FiMail /></span><div className="db-list__main"><b>Connexion par code email</b><small>Pas de mot de passe à retenir : un code à 6 chiffres vous est envoyé à chaque connexion.</small></div></li>
            <li><span className="db-list__ico"><FiLock /></span><div className="db-list__main"><b>Session</b><small>Votre session expire automatiquement après 12 h.</small></div></li>
            <li><span className="db-list__ico"><FiSave /></span><div className="db-list__main"><b>Client depuis</b><small>{dateFr(me?.createdAt)}</small></div></li>
          </ul>
        </Card>
      </div>
    </>
  );
}

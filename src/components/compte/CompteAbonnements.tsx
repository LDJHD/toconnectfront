"use client";

import Link from "next/link";
import { useState } from "react";
import { FiPlayCircle, FiPlus, FiRefreshCw } from "react-icons/fi";
import { PageHeader, Btn, Empty, Loading, Segmented } from "@/components/dashboard/ui";
import { useCompte } from "./CompteShell";
import { SubscriptionCard, isActive } from "./shared";

export default function CompteAbonnements() {
  const { me, abonnements, loading, refreshAbonnements } = useCompte();
  const [seg, setSeg] = useState<"actifs" | "tous">("actifs");
  const [moyen, setMoyen] = useState<"fedapay" | "geniuspay">("fedapay");
  const actifs = abonnements.filter(isActive);
  const list = seg === "actifs" ? actifs : abonnements;

  return (
    <>
      <PageHeader title="Mes abonnements" subtitle="Vos accès streaming, identifiants et dates de renouvellement"
        actions={<>
          <Btn variant="ghost" onClick={refreshAbonnements}><FiRefreshCw /> Actualiser</Btn>
          <Link href="/abonnements" className="db-btn db-btn--primary"><FiPlus /> Nouvel abonnement</Link>
        </>} />

      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <Segmented value={seg} onChange={setSeg} options={[{ value: "actifs", label: "En cours", count: actifs.length }, { value: "tous", label: "Historique", count: abonnements.length }]} />
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: ".84rem", fontWeight: 600 }}>
          Paiement du renouvellement :
          <select className="db-select-sm" value={moyen} onChange={(e) => setMoyen(e.target.value as any)}>
            <option value="fedapay">FedaPay (Mobile Money / carte)</option>
            <option value="geniuspay">GeniusPay</option>
          </select>
        </label>
      </div>

      {loading.abonnements ? <Loading /> : list.length === 0 ? (
        <div className="db-card"><Empty icon={<FiPlayCircle />} title={seg === "actifs" ? "Aucun abonnement en cours" : "Aucun abonnement"}
          text="Souscrivez en quelques clics, vos identifiants apparaîtront ici." action={<Link href="/abonnements" className="db-btn db-btn--primary">Voir les offres</Link>} /></div>
      ) : (
        <div className="db-grid db-grid--3">{list.map((a) => <SubscriptionCard key={a.id} abo={a} me={me} moyen={moyen} />)}</div>
      )}
      <p style={{ fontSize: ".8rem", color: "var(--tc-muted)", marginTop: 18 }}>
        Ne partagez jamais vos identifiants. Un souci de connexion ? Contactez-nous sur WhatsApp, nous répondons rapidement.
      </p>
    </>
  );
}

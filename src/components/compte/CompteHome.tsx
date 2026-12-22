"use client";

import Link from "next/link";
import { FiPlayCircle, FiShoppingBag, FiGift, FiPercent, FiArrowRight, FiShoppingCart, FiPlus } from "react-icons/fi";
import { Card, StatCard, Empty, OrderStatusBadge, Loading } from "@/components/dashboard/ui";
import { fcfa, dateFr } from "@/lib/format";
import { useCompte } from "./CompteShell";
import { SubscriptionCard, isActive } from "./shared";

export default function CompteHome() {
  const { me, loyalty, abonnements, commandes, loading } = useCompte();
  const actifs = abonnements.filter(isActive);
  const points = Number(loyalty?.points ?? me?.points ?? 0);
  const reduction = loyalty?.canApplyReduction ? loyalty.reductionPourcentage : 0;
  const name = me?.nom && me.nom !== "Non défini" ? me.nom.split(" ")[0] : "";
  const depense = commandes.filter((c) => c.statut !== "annulee").reduce((s, c) => s + Number(c.montantFinal || 0), 0);

  return (
    <>
      <div className="db-welcome">
        <div>
          <h2>Bonjour{name ? `, ${name}` : ""} 👋</h2>
          <p>Retrouvez vos abonnements, vos commandes et vos avantages fidélité.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/abonnements" className="tc-btn tc-btn--primary"><FiPlus /> Nouvel abonnement</Link>
          <Link href="/boutique" className="tc-btn tc-btn--light"><FiShoppingCart /> Boutique</Link>
        </div>
      </div>

      <div className="db-grid db-grid--stats" style={{ marginBottom: 20 }}>
        <StatCard hero label="Abonnements actifs" value={actifs.length} icon={<FiPlayCircle />} foot={<>{abonnements.length} au total</>} />
        <StatCard label="Commandes" value={commandes.length} icon={<FiShoppingBag />} foot={<>Total dépensé : <b>{fcfa(depense)}</b></>} />
        <StatCard label="Points fidélité" value={points.toFixed(2)} icon={<FiGift />} tone="info" foot={<Link href="/compte/fidelite" className="tc-textlink">Saisir un code</Link>} />
        <StatCard label="Réduction disponible" value={reduction ? `${reduction} %` : "—"} icon={<FiPercent />} tone={reduction ? undefined : "warning"}
          foot={reduction ? <><b>{loyalty.remainingUses}</b> utilisation(s) restante(s)</> : "Active dès 2 points"} />
      </div>

      <div className="db-grid db-grid--main">
        <Card title="Mes abonnements en cours" actions={<Link href="/compte/abonnements" className="db-btn db-btn--ghost db-btn--sm">Tout voir <FiArrowRight /></Link>}>
          {loading.abonnements ? <Loading /> : actifs.length === 0 ? (
            <Empty icon={<FiPlayCircle />} title="Aucun abonnement actif" text="Netflix, Prime Video, Spotify… à partir de quelques milliers de francs."
              action={<Link href="/abonnements" className="db-btn db-btn--primary">Découvrir les offres</Link>} />
          ) : (
            <div className="db-grid db-grid--2">{actifs.slice(0, 2).map((a) => <SubscriptionCard key={a.id} abo={a} me={me} moyen="fedapay" compact />)}</div>
          )}
        </Card>
        <Card title="Dernières commandes" noBody actions={<Link href="/compte/commandes" className="db-btn db-btn--ghost db-btn--sm">Tout voir</Link>}>
          {loading.commandes ? <Loading /> : commandes.length === 0 ? (
            <Empty icon={<FiShoppingBag />} title="Aucune commande" action={<Link href="/boutique" className="db-btn db-btn--primary">Commencer mes achats</Link>} />
          ) : (
            <ul className="db-list">
              {commandes.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <span className="db-list__ico"><FiShoppingBag /></span>
                  <div className="db-list__main"><b>{c.numero}</b><small>{dateFr(c.createdAt)} · {fcfa(c.montantFinal)}</small></div>
                  <OrderStatusBadge statut={c.statut} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

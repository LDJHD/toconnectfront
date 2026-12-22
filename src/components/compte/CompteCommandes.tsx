"use client";

import Link from "next/link";
import { useState } from "react";
import { FiShoppingBag, FiRefreshCw, FiExternalLink } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { PageHeader, DataTable, Btn, OrderStatusBadge, Modal, Empty, Badge } from "@/components/dashboard/ui";
import { fcfa, dateFr, ORDER_STATUS } from "@/lib/format";
import { waLink } from "@/lib/brand";
import { useCompte } from "./CompteShell";

const STEPS = ["en_attente", "confirmee", "en_preparation", "livree"];

export default function CompteCommandes() {
  const { commandes, loading, refreshCommandes } = useCompte();
  const [sel, setSel] = useState<any>(null);

  return (
    <>
      <PageHeader title="Mes commandes" subtitle="Historique et suivi de vos achats" actions={<Btn variant="ghost" onClick={refreshCommandes}><FiRefreshCw /> Actualiser</Btn>} />
      <DataTable
        rows={commandes}
        loading={loading.commandes}
        onRowClick={setSel}
        searchKeys={[(r) => r.numero]}
        searchPlaceholder="Numéro de commande…"
        empty={<Empty icon={<FiShoppingBag />} title="Aucune commande" text="Vos commandes passées sur la boutique s'afficheront ici." action={<Link href="/boutique" className="db-btn db-btn--primary">Aller à la boutique</Link>} />}
        columns={[
          { key: "n", header: "Commande", render: (c) => <><div className="db-cell-main">{c.numero}</div><div className="db-cell-sub">{dateFr(c.createdAt, true)}</div></> },
          { key: "i", header: "Articles", render: (c) => `${(c.items || []).reduce((s: number, i: any) => s + Number(i.quantite || 0), 0)} article(s)` },
          { key: "m", header: "Total", render: (c) => <><div className="db-cell-main">{fcfa(c.montantFinal)}</div>{Number(c.reductionPourcentage) > 0 && <div className="db-cell-sub">-{c.reductionPourcentage}% fidélité</div>}</> },
          { key: "s", header: "Statut", render: (c) => <OrderStatusBadge statut={c.statut} /> },
        ]}
      />
      <Modal open={!!sel} onClose={() => setSel(null)} size="lg" title={sel ? `Commande ${sel.numero}` : ""}
        footer={sel && <>
          <a className="db-btn db-btn--ghost" href={waLink(`Bonjour, je souhaite avoir des informations sur ma commande ${sel.numero}.`)} target="_blank" rel="noreferrer"><FaWhatsapp /> Une question ?</a>
          <Link className="db-btn db-btn--primary" href={`/commande/${sel.numero}`} target="_blank"><FiExternalLink /> Récapitulatif</Link>
        </>}>
        {sel && (
          <>
            {sel.statut === "annulee" ? <Badge tone="danger">Commande annulée</Badge> : (
              <div className="tc-steps" style={{ marginBottom: 20 }}>
                {STEPS.map((s, i) => {
                  const idx = STEPS.indexOf(sel.statut);
                  return (
                    <span key={s} style={{ display: "contents" }}>
                      {i > 0 && <span className="tc-step-sep" style={{ background: i <= idx ? "var(--tc-primary)" : undefined }} />}
                      <span className={`tc-step ${i < idx ? "is-done" : i === idx ? "is-current" : ""}`}><i>{i + 1}</i>{ORDER_STATUS[s].label}</span>
                    </span>
                  );
                })}
              </div>
            )}
            <div className="db-kv" style={{ marginBottom: 18 }}>
              <div><small>Date</small><span>{dateFr(sel.createdAt, true)}</span></div>
              <div><small>Livraison</small><span>{sel.adresseLivraison || "—"}</span></div>
            </div>
            <div className="db-card" style={{ overflow: "hidden" }}>
              <table className="db-table">
                <thead><tr><th>Article</th><th style={{ textAlign: "center" }}>Qté</th><th style={{ textAlign: "right" }}>Total</th></tr></thead>
                <tbody>
                  {(sel.items || []).map((it: any) => (
                    <tr key={it.id}><td className="db-cell-main" style={{ whiteSpace: "normal" }}>{it.nomArticle}</td><td style={{ textAlign: "center" }}>{it.quantite}</td><td style={{ textAlign: "right" }}>{fcfa(Number(it.prixUnitaire) * Number(it.quantite))}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ maxWidth: 320, marginLeft: "auto", marginTop: 14 }}>
              <div className="db-sum-row"><span>Sous-total</span><b>{fcfa(sel.montantTotal)}</b></div>
              {Number(sel.reductionPourcentage) > 0 && <div className="db-sum-row" style={{ color: "var(--tc-primary-700)" }}><span>Réduction fidélité ({sel.reductionPourcentage}%)</span><b>-{fcfa(sel.reductionMontant)}</b></div>}
              <div className="db-sum-row db-sum-row--total"><span>Total</span><span>{fcfa(sel.montantFinal)}</span></div>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}

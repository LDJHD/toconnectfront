"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiCheckCircle, FiPrinter, FiPackage } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import Breadcrumb from "../breadcrumb/Breadcrumb";
import { commandesService } from "@/lib/services/commandes";
import { fcfa, dateFr, ORDER_STATUS } from "@/lib/format";
import { BRAND, waLink } from "@/lib/brand";

const STEPS = ["en_attente", "confirmee", "en_preparation", "livree"];

export default function OrderView({ numero }: { numero: string }) {
  const [cmd, setCmd] = useState<any>(null);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    commandesService.getByNumero(numero).then((r) => { setCmd(r.data); setState("ok"); }).catch(() => setState("error"));
  }, [numero]);

  if (state === "loading") return <div className="tc-empty"><span className="spinner-border" style={{ color: "var(--tc-primary)" }} /></div>;
  if (state === "error" || !cmd) {
    return (
      <>
        <Breadcrumb title="Commande introuvable" />
        <div className="tc-empty">
          <div className="tc-empty__ico"><FiPackage /></div>
          <h3>Nous n'avons pas trouvé cette commande</h3>
          <p>Vérifiez le numéro <b>{numero}</b> ou contactez-nous.</p>
          <Link href="/track-order" className="tc-btn tc-btn--primary">Réessayer</Link>
        </div>
      </>
    );
  }

  const idx = STEPS.indexOf(cmd.statut);
  const status = ORDER_STATUS[cmd.statut];

  return (
    <>
      <Breadcrumb title={`Commande ${cmd.numero}`} crumbs={[{ label: "Suivi de commande", href: "/track-order" }, { label: cmd.numero }]} />
      <section style={{ padding: "24px 0 72px" }}>
        <div className="tc-container" style={{ maxWidth: 860 }}>
          <div className="tc-card tc-card__pad" style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div className="tc-trust__ico"><FiCheckCircle /></div>
                <div>
                  <h2 style={{ fontSize: "1.2rem", fontWeight: 800, margin: 0 }}>Merci {cmd.utilisateurNom?.split(" ")[0]} !</h2>
                  <span style={{ color: "var(--tc-muted)", fontSize: ".88rem" }}>Commande passée le {dateFr(cmd.createdAt, true)}</span>
                </div>
              </div>
              <span className={`tc-badge tc-badge--${status?.tone || "neutral"}`}>{status?.label || cmd.statut}</span>
            </div>
            {cmd.statut !== "annulee" && (
              <div className="tc-steps" style={{ marginBottom: 0 }}>
                {STEPS.map((s, i) => (
                  <span key={s} style={{ display: "contents" }}>
                    {i > 0 && <span className="tc-step-sep" style={{ background: i <= idx ? "var(--tc-primary)" : undefined }} />}
                    <span className={`tc-step ${i < idx ? "is-done" : i === idx ? "is-current" : ""}`}><i>{i + 1}</i>{ORDER_STATUS[s].label}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="tc-card" style={{ marginBottom: 20 }}>
            {(cmd.items || []).map((it: any) => (
              <div key={it.id} className="tc-line-item" style={{ gridTemplateColumns: "1fr auto" }}>
                <div><span className="tc-line-item__name">{it.nomArticle}</span><span className="tc-line-item__sub">{it.quantite} × {fcfa(it.prixUnitaire)}</span></div>
                <b>{fcfa(Number(it.prixUnitaire) * Number(it.quantite))}</b>
              </div>
            ))}
            <div className="tc-card__pad" style={{ borderTop: "1px solid var(--tc-line)" }}>
              <div style={{ maxWidth: 340, marginLeft: "auto" }}>
                <div className="tc-total-row"><span>Sous-total</span><b>{fcfa(cmd.montantTotal)}</b></div>
                {Number(cmd.reductionPourcentage) > 0 && <div className="tc-total-row" style={{ color: "var(--tc-primary)" }}><span>Réduction fidélité ({cmd.reductionPourcentage}%)</span><b>-{fcfa(cmd.reductionMontant)}</b></div>}
                <div className="tc-total-row tc-total-row--big"><span>Total</span><span>{fcfa(cmd.montantFinal)}</span></div>
              </div>
            </div>
          </div>

          <div className="tc-card tc-card__pad" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
            <div><small style={{ color: "var(--tc-muted)", fontWeight: 700 }}>Client</small><div style={{ fontWeight: 700 }}>{cmd.utilisateurNom}</div></div>
            <div><small style={{ color: "var(--tc-muted)", fontWeight: 700 }}>Téléphone</small><div style={{ fontWeight: 700 }}>{cmd.utilisateurTelephone}</div></div>
            <div><small style={{ color: "var(--tc-muted)", fontWeight: 700 }}>Livraison</small><div style={{ fontWeight: 700 }}>{cmd.adresseLivraison || "À convenir"}</div></div>
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <a href={waLink(`Bonjour ${BRAND.name}, je vous contacte au sujet de ma commande ${cmd.numero}.`)} target="_blank" rel="noreferrer" className="tc-btn tc-btn--wa"><FaWhatsapp /> Contacter le service client</a>
            <button onClick={() => window.print()} className="tc-btn tc-btn--ghost"><FiPrinter /> Imprimer</button>
            <Link href="/boutique" className="tc-btn tc-btn--ghost">Continuer mes achats</Link>
          </div>
        </div>
      </section>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FiZap, FiShield, FiUsers, FiRefreshCw, FiTv } from "react-icons/fi";
import Breadcrumb from "../breadcrumb/Breadcrumb";
import PlanCard, { PlanSkeletons } from "@/components/site/PlanCard";
import { abonnementsService } from "@/lib/services/abonnements";
import { asList } from "@/lib/format";
import { waLink } from "@/lib/brand";

const STEPS = [
  { ico: <FiTv />, t: "Choisissez", d: "La plateforme et la durée (1 à 12 mois)." },
  { ico: <FiShield />, t: "Payez en ligne", d: "Mobile Money ou carte, paiement sécurisé." },
  { ico: <FiZap />, t: "Recevez vos accès", d: "Identifiants par email, WhatsApp et dans votre espace." },
];

function AbonnementsPage() {
  const params = useSearchParams();
  const router = useRouter();
  const urlPlat = params.get("plateforme") || "all";
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    abonnementsService.getTypeComptes()
      .then((r) => setPlans(asList(r)))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const platforms = ["all", ...Array.from(new Set(plans.map((p) => p.plateforme).filter(Boolean)))];
  const active = platforms.find((p) => p.toLowerCase() === urlPlat.toLowerCase()) || "all";
  const list = active === "all" ? plans : plans.filter((p) => p.plateforme === active);
  const select = (p: string) => router.replace(p === "all" ? "/abonnements" : `/abonnements?plateforme=${encodeURIComponent(p)}`, { scroll: false });

  return (
    <>
      <Breadcrumb title="Abonnements streaming" subtitle="Netflix, Prime Video, Spotify et plus, à prix réduit, avec accès immédiat." />
      <div className="tc-container" style={{ paddingBottom: 72 }}>
        <div className="tc-tabs" style={{ margin: "8px 0 28px" }}>
          {platforms.map((p) => <button key={p} className={`tc-tab ${active === p ? "is-active" : ""}`} onClick={() => select(p)}>{p === "all" ? "Toutes les plateformes" : p}</button>)}
        </div>

        {error ? (
          <div className="tc-empty"><div className="tc-empty__ico"><FiTv /></div><h3>Impossible de charger les offres</h3><p>Vérifiez votre connexion puis rechargez la page.</p></div>
        ) : !loading && list.length === 0 ? (
          <div className="tc-empty"><div className="tc-empty__ico"><FiTv /></div><h3>Aucune offre disponible</h3><p>Contactez-nous sur WhatsApp pour connaître les prochaines disponibilités.</p>
            <a className="tc-btn tc-btn--wa" href={waLink("Bonjour, je cherche un abonnement streaming.")} target="_blank" rel="noreferrer">Nous écrire</a></div>
        ) : (
          <div className="tc-grid tc-grid--4">{loading ? <PlanSkeletons /> : list.map((p) => <PlanCard key={p.id} plan={p} />)}</div>
        )}

        <section style={{ marginTop: 64 }}>
          <div className="tc-head tc-head--center">
            <div><span className="tc-eyebrow">Simple et rapide</span><h2 className="tc-h2">Comment ça marche ?</h2></div>
          </div>
          <div className="tc-grid tc-grid--3">
            {STEPS.map((s, i) => (
              <div key={s.t} className="tc-card tc-card__pad" style={{ textAlign: "center" }}>
                <div className="tc-empty__ico" style={{ width: 60, height: 60, fontSize: "1.4rem", marginBottom: 14 }}>{s.ico}</div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 800, margin: "0 0 6px" }}>{i + 1}. {s.t}</h3>
                <p style={{ color: "var(--tc-muted)", margin: 0, fontSize: ".9rem" }}>{s.d}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 24, justifyContent: "center", flexWrap: "wrap", marginTop: 28, color: "var(--tc-muted)", fontSize: ".88rem" }}>
            <span><FiUsers /> Profil personnel avec code PIN</span>
            <span><FiRefreshCw /> Renouvellement en 1 clic depuis votre espace</span>
            <span><FiShield /> Assistance 7j/7 sur WhatsApp</span>
          </div>
        </section>
      </div>
    </>
  );
}

export default AbonnementsPage;

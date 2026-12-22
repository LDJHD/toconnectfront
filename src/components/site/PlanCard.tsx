"use client";

import Link from "next/link";
import { FiCheck, FiArrowRight } from "react-icons/fi";
import { PLATFORM_IMAGES } from "@/lib/brand";
import { fcfa, planImage } from "@/lib/format";

export default function PlanCard({ plan }: { plan: any }) {
  const ecrans = plan.nombreEcran || plan.nombre_ecran || 1;
  const feats = [
    `${ecrans} écran${ecrans > 1 ? "s" : ""} · profil personnel avec PIN`,
    "Accès livré immédiatement après paiement",
    "Assistance WhatsApp 7j/7",
  ];
  return (
    <article className="tc-plan">
      <div className="tc-plan__media">
        <img src={planImage(plan, PLATFORM_IMAGES)} alt={plan.plateforme} loading="lazy" />
        <span className="tc-plan__tag">{plan.plateforme}</span>
      </div>
      <div className="tc-plan__body">
        <h3 className="tc-plan__name">{plan.nom}</h3>
        <p className="tc-plan__desc">{plan.description || plan.composition || `Profitez de ${plan.plateforme} en illimité, sans engagement.`}</p>
        <ul className="tc-plan__feats">{feats.map((f) => <li key={f}><FiCheck /> {f}</li>)}</ul>
        <div className="tc-plan__price"><b>{fcfa(plan.prix)}</b><span>/ mois</span></div>
        <Link href={`/souscrire?typeCompteId=${plan.id}`} className="tc-btn tc-btn--primary tc-btn--block">S'abonner <FiArrowRight /></Link>
      </div>
    </article>
  );
}

export function PlanSkeletons({ n = 4 }: { n?: number }) {
  return <>{Array.from({ length: n }).map((_, i) => <div key={i} className="tc-skel" style={{ height: 440 }} />)}</>;
}

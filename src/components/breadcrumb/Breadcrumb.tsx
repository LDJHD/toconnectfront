import Link from "next/link";
import React from "react";

type Crumb = { label: string; href?: string };

/** En-tête de page (fil d'Ariane + titre). Conserve l'API historique `title`. */
const Breadcrumb = ({ title, subtitle, crumbs }: { title: string; subtitle?: string; crumbs?: Crumb[] }) => {
  const trail: Crumb[] = crumbs || [{ label: title }];
  return (
    <div className="tc-pagehero">
      <div className="tc-container">
        <nav className="tc-crumbs" aria-label="Fil d'Ariane">
          <Link href="/">Accueil</Link>
          {trail.map((c, i) => (
            <React.Fragment key={i}>
              <span aria-hidden>/</span>
              {c.href ? <Link href={c.href}>{c.label}</Link> : <span style={{ color: "var(--tc-ink)" }}>{c.label}</span>}
            </React.Fragment>
          ))}
        </nav>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  );
};

export default Breadcrumb;

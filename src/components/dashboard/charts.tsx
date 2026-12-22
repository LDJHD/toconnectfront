"use client";

import React from "react";

/** Histogramme d'une seule série (couleur de marque, pas de légende), infobulle au survol. */
export function BarChart({ data, format = (v) => String(v), height = 220 }: {
  data: { label: string; value: number; sub?: string }[];
  format?: (v: number) => string;
  height?: number;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = Math.max(1, Math.ceil(data.length / 10));
  return (
    <div className="db-chart" role="img" aria-label="Histogramme">
      <div className="db-chart__plot" style={{ height }}>
        <div className="db-chart__grid"><span /><span /><span /><span /></div>
        {data.map((d, i) => (
          <div className="db-chart__col" key={i}>
            <div className="db-tip"><b>{format(d.value)}</b>{d.sub || d.label}</div>
            <div className={`db-chart__bar ${d.value === 0 ? "db-chart__bar--zero" : ""}`} style={{ height: `${(d.value / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="db-chart__x">
        {data.map((d, i) => <span key={i}>{i % step === 0 ? d.label : ""}</span>)}
      </div>
    </div>
  );
}

/** Barres horizontales libellées (le texte porte la valeur, la couleur n'est jamais seule). */
export function HBars({ items, format = (v) => String(v) }: {
  items: { label: string; value: number; color?: string; icon?: React.ReactNode }[];
  format?: (v: number) => string;
}) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="db-hbars">
      {items.map((it) => (
        <div className="db-hbar" key={it.label}>
          <div className="db-hbar__top">
            <span>{it.icon}{it.label}</span>
            <b>{format(it.value)} <small style={{ color: "var(--tc-muted)", fontWeight: 600 }}>· {Math.round((it.value / total) * 100)}%</small></b>
          </div>
          <div className="db-hbar__track">
            <div className="db-hbar__fill" style={{ width: `${(it.value / max) * 100}%`, background: it.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Anneau de progression (niveau de fidélité). */
export function Ring({ value, max, label, sub }: { value: number; max: number; label: string; sub?: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, max ? value / max : 0));
  return (
    <svg viewBox="0 0 120 120" className="db-ring" aria-label={`${label} ${sub || ""}`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#eef2f0" strokeWidth="10" />
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--tc-primary)" strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 60 60)" style={{ transition: "stroke-dasharray .6s ease" }} />
      <text x="60" y="58" textAnchor="middle" fontSize="22" fontWeight="800" fill="var(--tc-ink)">{label}</text>
      {sub && <text x="60" y="78" textAnchor="middle" fontSize="10" fill="var(--tc-muted)">{sub}</text>}
    </svg>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiMenu, FiLogOut, FiExternalLink, FiSearch } from "react-icons/fi";
import { BRAND } from "@/lib/brand";
import { initials } from "./ui";

export type NavItem = { href: string; label: string; icon: React.ReactNode; badge?: number; alert?: boolean; exact?: boolean };
export type NavSection = { label?: string; items: NavItem[] };

export default function DashboardShell({
  sections, subtitle, userName, userSub, onLogout, topRight, children, onSearch,
}: {
  sections: NavSection[]; subtitle: string; userName: string; userSub?: string; onLogout: () => void;
  topRight?: React.ReactNode; children: React.ReactNode; onSearch?: (q: string) => void;
}) {
  const pathname = usePathname() || "";
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  const all = sections.flatMap((s) => s.items);
  const isActive = (it: NavItem) => (it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(it.href + "/"));
  const current = all.find(isActive);

  return (
    <div className="db">
      <aside className={`db-side ${open ? "is-open" : ""}`}>
        <Link href={sections[0]?.items[0]?.href || "/"} className="db-side__brand">
          <img src={BRAND.icon} alt="" />
          <div>
            <b>{BRAND.name}</b>
            <small>{subtitle}</small>
          </div>
        </Link>
        <nav className="db-side__nav">
          {sections.map((s, i) => (
            <div key={i}>
              {s.label && <div className="db-side__label">{s.label}</div>}
              {s.items.map((it) => (
                <Link key={it.href} href={it.href} className={`db-side__link ${isActive(it) ? "is-active" : ""}`}>
                  {it.icon}
                  <span>{it.label}</span>
                  {!!it.badge && <span className={`db-side__pill ${it.alert ? "db-side__pill--alert" : ""}`}>{it.badge > 99 ? "99+" : it.badge}</span>}
                </Link>
              ))}
            </div>
          ))}
          <div className="db-side__label">Site</div>
          <Link href="/" className="db-side__link" target="_blank"><FiExternalLink /><span>Voir la boutique</span></Link>
        </nav>
        <div className="db-side__foot">
          <div className="db-side__user">
            <span className="db-avatar">{initials(userName)}</span>
            <div style={{ minWidth: 0 }}>
              <b>{userName}</b>
              {userSub && <small>{userSub}</small>}
            </div>
            <button onClick={onLogout} title="Se déconnecter" aria-label="Se déconnecter"><FiLogOut /></button>
          </div>
        </div>
      </aside>
      <div className={`db-overlay ${open ? "is-open" : ""}`} onClick={() => setOpen(false)} />

      <div className="db-main">
        <header className="db-top">
          <button className="db-iconbtn db-top__burger" onClick={() => setOpen(true)} aria-label="Ouvrir le menu"><FiMenu /></button>
          <h2 className="db-top__title">{current?.label || "Tableau de bord"}</h2>
          {onSearch && (
            <div className="db-top__search">
              <FiSearch />
              <input placeholder="Recherche rapide…" onKeyDown={(e) => { if (e.key === "Enter") onSearch((e.target as HTMLInputElement).value); }} />
            </div>
          )}
          <div className="db-top__right">{topRight}</div>
        </header>
        <main className="db-content">{children}</main>
      </div>
    </div>
  );
}

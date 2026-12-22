"use client";

import "@/styles/dashboard.css";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FiGrid, FiShoppingBag, FiPlayCircle, FiLayers, FiKey, FiUsers, FiPackage, FiTag, FiGift,
  FiBell, FiShield, FiFolder, FiUserCheck,
} from "react-icons/fi";
import DashboardShell, { NavSection } from "@/components/dashboard/DashboardShell";
import Toastify from "@/components/toast-popup/Toastify";
import { clearAdminSession, getAdminSession } from "@/lib/session";
import { useAdminList, useAdminNotifications } from "./data";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [admin, setAdmin] = useState<any>(null);

  useEffect(() => {
    const s = getAdminSession();
    if (!s) { router.replace("/admin"); return; }
    setAdmin(s.admin);
  }, [router]);

  const ready = !!admin;
  const { rows: commandes } = useAdminList(ready ? "/commandes" : null);
  const { unread } = useAdminNotifications(ready);
  const pending = commandes.filter((c) => c.statut === "en_attente").length;

  if (!admin) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><span className="spinner-border" style={{ color: "var(--tc-primary)" }} /></div>;
  }

  const sections: NavSection[] = [
    { items: [{ href: "/admin/dashboard", label: "Vue d'ensemble", icon: <FiGrid />, exact: true }] },
    {
      label: "Boutique",
      items: [
        { href: "/admin/commandes", label: "Commandes", icon: <FiShoppingBag />, badge: pending, alert: pending > 0 },
        { href: "/admin/articles", label: "Articles", icon: <FiPackage /> },
        { href: "/admin/categories", label: "Catégories", icon: <FiFolder /> },
      ],
    },
    {
      label: "Streaming",
      items: [
        { href: "/admin/abonnements", label: "Abonnements", icon: <FiPlayCircle /> },
        { href: "/admin/formules", label: "Formules", icon: <FiLayers /> },
        { href: "/admin/comptes", label: "Comptes", icon: <FiKey /> },
        { href: "/admin/profils", label: "Profils & PIN", icon: <FiShield /> },
      ],
    },
    {
      label: "Clients",
      items: [
        { href: "/admin/utilisateurs", label: "Utilisateurs", icon: <FiUsers /> },
        { href: "/admin/codes", label: "Codes fidélité", icon: <FiGift /> },
        { href: "/admin/notifications", label: "Notifications", icon: <FiBell />, badge: unread, alert: unread > 0 },
      ],
    },
    { label: "Paramètres", items: [{ href: "/admin/administrateurs", label: "Administrateurs", icon: <FiUserCheck /> }] },
  ];

  const logout = () => { clearAdminSession(); router.replace("/admin"); };

  return (
    <DashboardShell
      sections={sections}
      subtitle="Administration"
      userName={admin.nom || admin.email?.split("@")[0] || "Admin"}
      userSub={admin.email}
      onLogout={logout}
      onSearch={(q) => router.push(`/admin/commandes?q=${encodeURIComponent(q)}`)}
      topRight={
        <>
          <Link href="/admin/commandes?statut=en_attente" className="db-iconbtn" title="Commandes en attente">
            <FiShoppingBag />{pending > 0 && <span className="db-iconbtn__dot">{pending}</span>}
          </Link>
          <Link href="/admin/notifications" className="db-iconbtn" title="Notifications">
            <FiBell />{unread > 0 && <span className="db-iconbtn__dot">{unread > 99 ? "99+" : unread}</span>}
          </Link>
          <Link href="/admin/codes" className="db-iconbtn" title="Générer un code"><FiTag /></Link>
        </>
      }
    >
      {children}
      <Toastify />
    </DashboardShell>
  );
}

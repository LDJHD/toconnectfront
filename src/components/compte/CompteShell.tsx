"use client";

import "@/styles/dashboard.css";
import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import useSWR from "swr";
import { useDispatch, useSelector } from "react-redux";
import { FiGrid, FiPlayCircle, FiShoppingBag, FiGift, FiBell, FiUser, FiShoppingCart, FiHeart } from "react-icons/fi";
import DashboardShell, { NavSection } from "@/components/dashboard/DashboardShell";
import Toastify from "@/components/toast-popup/Toastify";
import { clearUserSession, getUserSession, updateStoredUser, UserSession } from "@/lib/session";
import { meService } from "@/lib/services/me";
import { notificationsService } from "@/lib/services/notifications";
import { asList } from "@/lib/format";
import { logout } from "@/store/reducers/registrationSlice";
import type { RootState } from "@/store";

type Ctx = {
  session: UserSession;
  me: any; loyalty: any; abonnements: any[]; commandes: any[]; notifications: any[]; unread: number;
  loading: { me: boolean; abonnements: boolean; commandes: boolean; notifications: boolean };
  refreshMe: () => void; refreshAbonnements: () => void; refreshCommandes: () => void; refreshNotifications: () => void;
};

const CompteContext = createContext<Ctx | null>(null);
export const useCompte = () => useContext(CompteContext)!;

const opts = { revalidateOnFocus: false };

function CompteData({ session, children }: { session: UserSession; children: React.ReactNode }) {
  const meQ = useSWR("me", () => meService.get().then((r) => r.data), opts);
  const aboQ = useSWR("me-abos", () => meService.abonnements().then(asList), opts);
  const cmdQ = useSWR("me-cmds", () => meService.commandes().then(asList), opts);
  const notQ = useSWR("me-notifs", () => notificationsService.getMesNotifications(), { ...opts, refreshInterval: 60000 });

  // Garde le localStorage synchronisé (points, nom…) pour le header du site.
  useEffect(() => {
    if (meQ.data?.utilisateur) updateStoredUser(meQ.data.utilisateur);
  }, [meQ.data]);

  const value: Ctx = {
    session,
    me: meQ.data?.utilisateur || session.utilisateur || {},
    loyalty: meQ.data?.loyalty || null,
    abonnements: aboQ.data || [],
    commandes: cmdQ.data || [],
    notifications: notQ.data?.data || [],
    unread: notQ.data?.nonLues || 0,
    loading: { me: meQ.isLoading, abonnements: aboQ.isLoading, commandes: cmdQ.isLoading, notifications: notQ.isLoading },
    refreshMe: () => meQ.mutate(), refreshAbonnements: () => aboQ.mutate(), refreshCommandes: () => cmdQ.mutate(), refreshNotifications: () => notQ.mutate(),
  };
  return <CompteContext.Provider value={value}>{children}</CompteContext.Provider>;
}

function Inner({ children }: { children: React.ReactNode }) {
  const { me, unread, abonnements } = useCompte();
  const router = useRouter();
  const dispatch = useDispatch();
  const cartCount = useSelector((s: RootState) => s.cart.items.reduce((n, i) => n + i.quantity, 0));

  const sections: NavSection[] = [
    { items: [{ href: "/compte", label: "Tableau de bord", icon: <FiGrid />, exact: true }] },
    {
      label: "Mon activité",
      items: [
        { href: "/compte/abonnements", label: "Mes abonnements", icon: <FiPlayCircle />, badge: abonnements.length || undefined },
        { href: "/compte/commandes", label: "Mes commandes", icon: <FiShoppingBag /> },
        { href: "/compte/fidelite", label: "Fidélité & codes", icon: <FiGift /> },
        { href: "/compte/notifications", label: "Notifications", icon: <FiBell />, badge: unread, alert: unread > 0 },
      ],
    },
    { label: "Compte", items: [{ href: "/compte/profil", label: "Mon profil", icon: <FiUser /> }] },
  ];

  const name = me?.nom && me.nom !== "Non défini" ? me.nom : (me?.email || "").split("@")[0];

  return (
    <DashboardShell
      sections={sections}
      subtitle="Espace client"
      userName={name || "Client"}
      userSub={me?.email}
      onLogout={() => { clearUserSession(); dispatch(logout()); router.replace("/"); }}
      topRight={<>
        <Link href="/wishlist" className="db-iconbtn" title="Favoris"><FiHeart /></Link>
        <Link href="/cart" className="db-iconbtn" title="Panier"><FiShoppingCart />{cartCount > 0 && <span className="db-iconbtn__dot">{cartCount}</span>}</Link>
        <Link href="/compte/notifications" className="db-iconbtn" title="Notifications"><FiBell />{unread > 0 && <span className="db-iconbtn__dot">{unread}</span>}</Link>
      </>}
    >
      {children}
      <Toastify />
    </DashboardShell>
  );
}

export default function CompteShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<UserSession | null>(null);

  useEffect(() => {
    const s = getUserSession();
    if (!s) { router.replace(`/login?redirect=${encodeURIComponent(pathname || "/compte")}`); return; }
    setSession(s);
  }, [router, pathname]);

  if (!session) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><span className="spinner-border" style={{ color: "var(--tc-primary)" }} /></div>;
  }
  return <CompteData session={session}><Inner>{children}</Inner></CompteData>;
}

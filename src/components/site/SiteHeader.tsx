"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FiSearch, FiUser, FiHeart, FiShoppingBag, FiMenu, FiX, FiChevronDown, FiGrid, FiPlayCircle, FiGift,
  FiBell, FiLogOut, FiTruck, FiPhone, FiPackage, FiHome, FiMail, FiInfo,
} from "react-icons/fi";
import type { RootState } from "@/store";
import { logout, setUserData } from "@/store/reducers/registrationSlice";
import { setSearchTerm } from "@/store/reducers/filterReducer";
import { notificationsService } from "@/lib/services/notifications";
import { clearUserSession, getUserSession } from "@/lib/session";
import { BRAND, PLATFORMS, SHOP_CATEGORIES } from "@/lib/brand";
import CartDrawer from "./CartDrawer";

const STREAMING = PLATFORMS.filter((p) => p !== "Pack");

export default function SiteHeader() {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname() || "";
  const cartCount = useSelector((s: RootState) => s.cart.items.reduce((n, i) => n + i.quantity, 0));
  const wishCount = useSelector((s: RootState) => s.wishlist.wishlist.length);
  const isAuth = useSelector((s: RootState) => s.registration.isAuthenticated);
  const searchTerm = useSelector((s: RootState) => s.filter.searchTerm);

  const [user, setUser] = useState<any>(null);
  const [unread, setUnread] = useState(0);
  const [q, setQ] = useState(searchTerm || "");
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accOpen, setAccOpen] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  const accRef = useRef<HTMLDivElement>(null);

  // Synchronise l'état de connexion (localStorage ⇄ Redux), y compris après connexion/déconnexion.
  useEffect(() => {
    const sync = () => {
      const s = getUserSession();
      setUser(s?.utilisateur || (s ? { email: s.email } : null));
      dispatch(setUserData({ isAuthenticated: !!s, user: s }));
    };
    sync();
    window.addEventListener("tc-session", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("tc-session", sync); window.removeEventListener("storage", sync); };
  }, [dispatch]);

  useEffect(() => {
    if (!isAuth) { setUnread(0); return; }
    let stop = false;
    const load = () => notificationsService.getMesNotifications().then((r) => !stop && setUnread(r?.nonLues ?? 0)).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    return () => { stop = true; clearInterval(t); };
  }, [isAuth]);

  useEffect(() => { setMenuOpen(false); setAccOpen(false); }, [pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (accRef.current && !accRef.current.contains(e.target as Node)) setAccOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || cartOpen ? "hidden" : "";
  }, [menuOpen, cartOpen]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    dispatch(setSearchTerm(term));
    router.push(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
  };

  const doLogout = () => {
    clearUserSession();
    dispatch(logout());
    setAccOpen(false);
    router.push("/");
  };

  const displayName = user?.nom && user.nom !== "Non défini" ? user.nom : (user?.email || "").split("@")[0];
  const points = Number(user?.points || 0);
  const active = (href: string) => (href === "/" ? pathname === "/" || pathname === "/home" : pathname.startsWith(href));

  const searchForm = (cls: string) => (
    <form className={`tc-search ${cls}`} onSubmit={submit} role="search">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit, une marque, un abonnement…" aria-label="Rechercher" />
      <button type="submit" aria-label="Lancer la recherche"><FiSearch /></button>
    </form>
  );

  return (
    <>
      <div className="tc-topbar">
        <div className="tc-container">
          <div className="tc-topbar__msg"><FiTruck /> <span>Livraison rapide à <b>Cotonou</b> et environs · Accès streaming immédiat après paiement</span></div>
          <div className="tc-topbar__links">
            <a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noreferrer"><FiPhone /> {BRAND.whatsappDisplay}</a>
            <Link href="/track-order">Suivre ma commande</Link>
            <Link href="/contact-us">Aide</Link>
          </div>
        </div>
      </div>

      <header className="tc-header">
        <div className="tc-container">
          <div className="tc-header__main">
            <button className="tc-icon-btn tc-burger" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu"><FiMenu /></button>
            <Link href="/" className="tc-logo" aria-label={`${BRAND.name} — accueil`}>
              <img src={BRAND.logo} alt={BRAND.name} />
            </Link>
            {searchForm("tc-search--desk")}
            <div className="tc-actions">
              <div className="tc-account" ref={accRef}>
                {isAuth ? (
                  <button className="tc-icon-btn" onClick={() => setAccOpen((v) => !v)} aria-expanded={accOpen} aria-haspopup="menu">
                    <span className="db-avatar" style={{ width: 32, height: 32, fontSize: ".78rem", background: "var(--tc-primary)", color: "#fff", borderRadius: "50%", display: "grid", placeItems: "center", fontWeight: 800 }}>
                      {(displayName || "?").slice(0, 1).toUpperCase()}
                    </span>
                    <span className="tc-icon-btn__txt"><small>Bonjour</small><b>{displayName?.slice(0, 14) || "Mon compte"} <FiChevronDown size={12} /></b></span>
                    {unread > 0 && <span className="tc-count" style={{ left: 22, background: "#e5484d" }}>{unread}</span>}
                  </button>
                ) : (
                  <Link href="/login" className="tc-icon-btn">
                    <FiUser />
                    <span className="tc-icon-btn__txt"><small>Bienvenue</small><b>Se connecter</b></span>
                  </Link>
                )}
                {isAuth && accOpen && (
                  <div className="tc-account__menu" role="menu">
                    <div className="tc-account__head">
                      <b>{displayName}</b>
                      <small>{user?.email}</small>
                      <div style={{ marginTop: 8 }}><span className="tc-badge tc-badge--primary tc-badge--plain"><FiGift /> {points.toFixed(2)} points</span></div>
                    </div>
                    <Link href="/compte"><FiGrid /> Mon tableau de bord</Link>
                    <Link href="/compte/abonnements"><FiPlayCircle /> Mes abonnements</Link>
                    <Link href="/compte/commandes"><FiPackage /> Mes commandes</Link>
                    <Link href="/compte/fidelite"><FiGift /> Saisir un code fidélité</Link>
                    <Link href="/compte/notifications"><FiBell /> Notifications {unread > 0 && <span className="tc-badge tc-badge--danger tc-badge--plain" style={{ marginLeft: "auto" }}>{unread}</span>}</Link>
                    <button className="is-danger" onClick={doLogout}><FiLogOut /> Se déconnecter</button>
                  </div>
                )}
              </div>
              <Link href="/wishlist" className="tc-icon-btn" aria-label="Favoris">
                <FiHeart />
                {wishCount > 0 && <span className="tc-count">{wishCount}</span>}
                <span className="tc-icon-btn__txt"><small>Mes</small><b>Favoris</b></span>
              </Link>
              <button className="tc-icon-btn" onClick={() => setCartOpen(true)} aria-label="Panier">
                <FiShoppingBag />
                {cartCount > 0 && <span className="tc-count">{cartCount}</span>}
                <span className="tc-icon-btn__txt"><small>Mon</small><b>Panier</b></span>
              </button>
            </div>
          </div>
          {searchForm("tc-search--mobile")}
        </div>

        <nav className="tc-nav" aria-label="Navigation principale">
          <div className="tc-container">
            <ul className="tc-nav__list">
              <li className="tc-nav__item"><Link href="/" className={`tc-nav__link ${active("/") ? "is-active" : ""}`}>Accueil</Link></li>
              <li className="tc-nav__item">
                <Link href="/abonnements" className={`tc-nav__link ${active("/abonnements") ? "is-active" : ""}`}>Abonnements <FiChevronDown size={14} /></Link>
                <div className="tc-dropdown">
                  {STREAMING.map((p) => <Link key={p} href={`/abonnements?plateforme=${encodeURIComponent(p)}`}><FiPlayCircle /> {p}</Link>)}
                  <Link href="/abonnements" style={{ color: "var(--tc-primary)" }}>Toutes les offres →</Link>
                </div>
              </li>
              <li className="tc-nav__item">
                <Link href="/boutique" className={`tc-nav__link ${active("/boutique") ? "is-active" : ""}`}>Boutique <FiChevronDown size={14} /></Link>
                <div className="tc-dropdown">
                  {SHOP_CATEGORIES.map((c) => <Link key={c.slug} href={`/boutique?cat=${c.slug}`}>{c.nom}</Link>)}
                  <Link href="/boutique" style={{ color: "var(--tc-primary)" }}>Tout le catalogue →</Link>
                </div>
              </li>
              <li className="tc-nav__item"><Link href="/composer-pack" className={`tc-nav__link ${active("/composer-pack") ? "is-active" : ""}`}>Composer mon pack</Link></li>
              <li className="tc-nav__item"><Link href="/about-us" className={`tc-nav__link ${active("/about-us") ? "is-active" : ""}`}>À propos</Link></li>
              <li className="tc-nav__item"><Link href="/contact-us" className={`tc-nav__link ${active("/contact-us") ? "is-active" : ""}`}>Contact</Link></li>
            </ul>
            <Link href={isAuth ? "/compte/fidelite" : "/login"} className="tc-nav__promo"><FiGift /> Codes fidélité : jusqu'à 15 % de réduction</Link>
          </div>
        </nav>
      </header>

      {/* Menu mobile */}
      {menuOpen && <div className="tc-overlay" onClick={() => setMenuOpen(false)} />}
      <aside className={`tc-drawer tc-drawer--left ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="tc-drawer__head">
          <img src={BRAND.logo} alt={BRAND.name} style={{ height: 26 }} />
          <button className="tc-close" onClick={() => setMenuOpen(false)} aria-label="Fermer"><FiX /></button>
        </div>
        <div className="tc-drawer__body tc-mnav">
          <Link href="/"><FiHome /> Accueil</Link>
          <button onClick={() => setSub(sub === "abo" ? null : "abo")}><FiPlayCircle /> Abonnements <FiChevronDown style={{ marginLeft: "auto", transform: sub === "abo" ? "rotate(180deg)" : undefined }} /></button>
          {sub === "abo" && <div className="tc-mnav__sub">{STREAMING.map((p) => <Link key={p} href={`/abonnements?plateforme=${encodeURIComponent(p)}`}>{p}</Link>)}<Link href="/abonnements">Toutes les offres</Link></div>}
          <button onClick={() => setSub(sub === "shop" ? null : "shop")}><FiShoppingBag /> Boutique <FiChevronDown style={{ marginLeft: "auto", transform: sub === "shop" ? "rotate(180deg)" : undefined }} /></button>
          {sub === "shop" && <div className="tc-mnav__sub">{SHOP_CATEGORIES.map((c) => <Link key={c.slug} href={`/boutique?cat=${c.slug}`}>{c.nom}</Link>)}<Link href="/boutique">Tout le catalogue</Link></div>}
          <Link href="/composer-pack"><FiPackage /> Composer mon pack</Link>
          <Link href="/track-order"><FiTruck /> Suivre ma commande</Link>
          <Link href="/about-us"><FiInfo /> À propos</Link>
          <Link href="/contact-us"><FiMail /> Contact</Link>
          <div style={{ height: 16 }} />
          {isAuth ? (
            <>
              <Link href="/compte"><FiGrid /> Mon espace client</Link>
              <Link href="/compte/fidelite"><FiGift /> Mes points ({points.toFixed(2)})</Link>
              <button onClick={doLogout} style={{ color: "var(--tc-danger)" }}><FiLogOut /> Se déconnecter</button>
            </>
          ) : (
            <Link href="/login" className="tc-btn tc-btn--primary tc-btn--block" style={{ color: "#fff", justifyContent: "center", border: 0 }}><FiUser /> Se connecter</Link>
          )}
        </div>
      </aside>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}

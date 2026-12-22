"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { IconType } from "react-icons";
import { FiArrowRight, FiShield, FiZap, FiTruck, FiHeadphones, FiPlayCircle, FiGift, FiStar, FiShoppingBag } from "react-icons/fi";
import { TbBasket, TbShirt, TbShoe, TbDiamond, TbBread, TbChefHat, TbPerfume, TbBuildingCommunity, TbPackage } from "react-icons/tb";
import { abonnementsService } from "@/lib/services/abonnements";
import { articlesService } from "@/lib/services/articles";
import { categoriesService } from "@/lib/services/categories";
import { asList, slugify } from "@/lib/format";
import { PLATFORM_IMAGES, SHOP_CATEGORIES } from "@/lib/brand";
import PlanCard, { PlanSkeletons } from "./PlanCard";
import ProductCard, { ProductSkeletons } from "./ProductCard";

const CAT_ICONS: Record<string, IconType> = {
  supermarche: TbBasket, vetement: TbShirt, vetements: TbShirt, chaussure: TbShoe, chaussures: TbShoe, accessoire: TbDiamond, accessoires: TbDiamond,
  alimentation: TbBread, restauration: TbChefHat, cosmetique: TbPerfume, appartement: TbBuildingCommunity,
};

function Hero() {
  return (
    <section className="tc-hero">
      <div className="tc-container">
        <div className="tc-hero__grid">
          <div>
            <span className="tc-hero__pill"><FiStar /> La plateforme streaming & shopping du Bénin</span>
            <h1>Vos séries, votre musique et vos courses, <em>au même endroit.</em></h1>
            <p>Abonnements Netflix, Prime Video, Spotify et Disney+ à petit prix, plus une boutique complète livrée chez vous. Paiement Mobile Money sécurisé.</p>
            <div className="tc-hero__cta">
              <Link href="/abonnements" className="tc-btn tc-btn--primary tc-btn--lg"><FiPlayCircle /> Voir les abonnements</Link>
              <Link href="/boutique" className="tc-btn tc-btn--light tc-btn--lg">Explorer la boutique <FiArrowRight /></Link>
            </div>
            <div className="tc-hero__stats">
              <div><b>5 min</b><span>pour recevoir vos accès</span></div>
              <div><b>7j/7</b><span>assistance WhatsApp</span></div>
              <div><b>100 %</b><span>paiement sécurisé</span></div>
            </div>
          </div>
          <div className="tc-hero__visual" aria-hidden>
            <div className="tc-hero__main">
              <img src="/assets/img/common/boutique-1400.jpg" alt="" />
              <span className="tc-hero__tag"><FiShoppingBag /> Boutique en ligne · livraison rapide</span>
            </div>
            <div className="tc-hero__row">
              {(["Netflix", "Prime Video", "Spotify"] as const).map((p) => (
                <Link key={p} href={`/abonnements?plateforme=${encodeURIComponent(p)}`} className="tc-hero__tile" tabIndex={-1}>
                  <img src={PLATFORM_IMAGES[p]} alt="" />
                </Link>
              ))}
            </div>
            <div className="tc-hero__float"><i><FiZap /></i><div><b>Accès instantané</b><small>Identifiants envoyés par email</small></div></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Trust() {
  const items = [
    { ico: <FiZap />, t: "Activation immédiate", s: "Accès livrés après paiement" },
    { ico: <FiShield />, t: "Paiement sécurisé", s: "MTN, Moov, carte bancaire" },
    { ico: <FiTruck />, t: "Livraison rapide", s: "Cotonou et environs" },
    { ico: <FiHeadphones />, t: "Support 7j/7", s: "Réponse rapide sur WhatsApp" },
  ];
  return (
    <section className="tc-trust">
      <div className="tc-container">
        <div className="tc-trust__grid">
          {items.map((i) => <div key={i.t} className="tc-trust__item"><span className="tc-trust__ico">{i.ico}</span><div><b>{i.t}</b><span>{i.s}</span></div></div>)}
        </div>
      </div>
    </section>
  );
}

function Plans() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  useEffect(() => { abonnementsService.getTypeComptes().then((r) => setPlans(asList(r))).catch(() => {}).finally(() => setLoading(false)); }, []);
  const platforms = useMemo(() => ["all", ...new Set(plans.map((p) => p.plateforme))], [plans]);
  const list = (tab === "all" ? plans : plans.filter((p) => p.plateforme === tab)).slice(0, 8);
  if (!loading && plans.length === 0) return null;
  return (
    <section className="tc-section">
      <div className="tc-container">
        <div className="tc-head">
          <div>
            <span className="tc-eyebrow"><FiPlayCircle /> Abonnements streaming</span>
            <h2 className="tc-h2">Choisissez votre plateforme</h2>
            <p className="tc-lead">Des formules mensuelles sans engagement, avec votre propre profil et code PIN.</p>
          </div>
          <Link href="/abonnements" className="tc-link-arrow">Toutes les offres <FiArrowRight /></Link>
        </div>
        {platforms.length > 2 && (
          <div className="tc-tabs" style={{ marginBottom: 24 }}>
            {platforms.map((p) => <button key={p} className={`tc-tab ${tab === p ? "is-active" : ""}`} onClick={() => setTab(p)}>{p === "all" ? "Toutes" : p}</button>)}
          </div>
        )}
        <div className="tc-grid tc-grid--4 tc-scroll-x">{loading ? <PlanSkeletons /> : list.map((p) => <PlanCard key={p.id} plan={p} />)}</div>
      </div>
    </section>
  );
}

function Categories() {
  const [cats, setCats] = useState<any[]>([]);
  useEffect(() => { categoriesService.getAll().then((r) => setCats(asList(r))).catch(() => {}); }, []);
  const list = cats.length ? cats.map((c) => ({ nom: c.nom, slug: slugify(c.nom), count: c.articlesCount })) : SHOP_CATEGORIES;
  return (
    <section className="tc-section tc-section--muted">
      <div className="tc-container">
        <div className="tc-head tc-head--center">
          <span className="tc-eyebrow">Boutique</span>
          <h2 className="tc-h2">Achetez par catégorie</h2>
          <p className="tc-lead">Du supermarché à la mode, tout ce dont vous avez besoin, livré chez vous.</p>
        </div>
        <div className="tc-cats">
          {list.slice(0, 8).map((c: any) => {
            const Ico = CAT_ICONS[c.slug] || TbPackage;
            return (
              <Link key={c.slug} href={`/boutique?cat=${c.slug}`} className="tc-cat">
                <span className="tc-cat__ico"><Ico /></span>
                <b>{c.nom}</b>
                {typeof c.count === "number" && <small>{c.count} article{c.count > 1 ? "s" : ""}</small>}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Featured() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    articlesService.featured()
      .then(async (r) => {
        let list = asList(r);
        if (list.length < 4) list = asList(await articlesService.getAll({ limit: 8 }));
        setItems(list.slice(0, 8));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  if (!loading && items.length === 0) return null;
  return (
    <section className="tc-section">
      <div className="tc-container">
        <div className="tc-head">
          <div>
            <span className="tc-eyebrow">Sélection</span>
            <h2 className="tc-h2">Produits populaires</h2>
            <p className="tc-lead">Les articles préférés de nos clients cette semaine.</p>
          </div>
          <Link href="/boutique" className="tc-link-arrow">Voir tout le catalogue <FiArrowRight /></Link>
        </div>
        <div className="tc-products">{loading ? <ProductSkeletons /> : items.map((a) => <ProductCard key={a.id} a={a} />)}</div>
      </div>
    </section>
  );
}

function Banners() {
  return (
    <section className="tc-section" style={{ paddingTop: 0 }}>
      <div className="tc-container">
        <div className="tc-banners">
          <Link href="/boutique?cat=supermarche" className="tc-banner">
            <img src="/assets/img/common/ravitaillment-1400.jpg" alt="" loading="lazy" />
            <div><small>Supermarché</small><h3>Vos courses du quotidien livrées à domicile</h3><span className="tc-btn tc-btn--light tc-btn--sm">Faire mes courses <FiArrowRight /></span></div>
          </Link>
          <Link href="/composer-pack" className="tc-banner">
            <img src="/assets/img/common/restauration-1400.jpg" alt="" loading="lazy" />
            <div><small>Nouveau</small><h3>Composez votre pack alimentaire sur mesure</h3><span className="tc-btn tc-btn--light tc-btn--sm">Composer <FiArrowRight /></span></div>
          </Link>
        </div>
      </div>
    </section>
  );
}

function LoyaltyCta() {
  return (
    <section className="tc-section" style={{ paddingTop: 0 }}>
      <div className="tc-container">
        <div className="tc-cta">
          <div>
            <h2><FiGift /> Gagnez des réductions à chaque achat</h2>
            <p>Saisissez vos codes fidélité dans votre espace client : chaque code ajoute 0,05 point, et dès 2 points vous profitez de 2 % de réduction sur votre panier.</p>
          </div>
          <div className="tc-cta__actions">
            <Link href="/compte/fidelite" className="tc-btn tc-btn--light tc-btn--lg">Mon espace fidélité</Link>
            <Link href="/faq" className="tc-btn tc-btn--lg" style={{ color: "#fff", borderColor: "rgba(255,255,255,.4)" }}>En savoir plus</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Trust />
      <Plans />
      <Categories />
      <Featured />
      <Banners />
      <LoyaltyCta />
    </>
  );
}


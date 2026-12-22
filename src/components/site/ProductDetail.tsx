"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FiHeart, FiShoppingBag, FiMinus, FiPlus, FiTruck, FiShield, FiRefreshCw, FiZap, FiPackage, FiShare2 } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import Breadcrumb from "@/components/breadcrumb/Breadcrumb";
import { articlesService } from "@/lib/services/articles";
import { BACKEND_URL } from "@/lib/api";
import { asList, fcfa, slugify } from "@/lib/format";
import { BRAND, waLink } from "@/lib/brand";
import { showSuccessToast } from "@/components/toast-popup/Toastify";
import ProductCard, { useAddToCart, useWishlistToggle } from "./ProductCard";

export default function ProductDetail() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const [p, setP] = useState<any>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [related, setRelated] = useState<any[]>([]);
  const add = useAddToCart();
  const wish = useWishlistToggle();

  useEffect(() => {
    if (!id) { setState("missing"); return; }
    setState("loading"); setImg(0); setQty(1);
    articlesService.getById(Number(id))
      .then((r) => {
        const a = r.data?.article || r.data;
        if (!a?.id) { setState("missing"); return; }
        setP(a); setState("ok");
        if (Array.isArray(r.data?.similaires)) setRelated(r.data.similaires.slice(0, 4));
        else if (a.categoryId) articlesService.getAll({ category_id: a.categoryId, limit: 5 }).then((x) => setRelated(asList(x).filter((o) => o.id !== a.id).slice(0, 4))).catch(() => {});
      })
      .catch(() => setState("missing"));
  }, [id]);

  if (state === "loading") {
    return <div className="tc-container"><div className="tc-pdp"><div className="tc-skel" style={{ aspectRatio: "1/1" }} /><div><div className="tc-skel" style={{ height: 40, marginBottom: 16 }} /><div className="tc-skel" style={{ height: 200 }} /></div></div></div>;
  }
  if (state === "missing" || !p) {
    return (
      <div className="tc-empty" style={{ padding: "96px 20px" }}>
        <div className="tc-empty__ico"><FiPackage /></div>
        <h3>Produit introuvable</h3>
        <p>Ce produit n'existe plus ou a été retiré du catalogue.</p>
        <Link href="/boutique" className="tc-btn tc-btn--primary">Retour à la boutique</Link>
      </div>
    );
  }

  const images: string[] = (p.images || []).map((i: any) => { const u = i.imageUrl || i.image_url; return u?.startsWith("http") ? u : `${BACKEND_URL}${u}`; });
  if (!images.length) images.push("/assets/img/common/about.png");
  const prix = Number(p.prixPromo || p.prix);
  const promo = p.prixPromo && Number(p.prixPromo) < Number(p.prix);
  const stock = Number(p.stock ?? 0);
  const out = stock <= 0;
  const cat = p.category?.nom;

  const buyNow = () => { add(p, qty); router.push("/checkout"); };
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) { try { await navigator.share({ title: p.nom, url }); } catch { /* annulé */ } }
    else { navigator.clipboard?.writeText(url); showSuccessToast("Lien copié"); }
  };

  return (
    <>
      <Breadcrumb title={p.nom} crumbs={[{ label: "Boutique", href: "/boutique" }, ...(cat ? [{ label: cat, href: `/boutique?cat=${slugify(cat)}` }] : []), { label: p.nom }]} />
      <div className="tc-container">
        <div className="tc-pdp">
          <div>
            <div className="tc-gallery__main"><img src={images[img]} alt={p.nom} /></div>
            {images.length > 1 && (
              <div className="tc-gallery__thumbs">
                {images.map((src, i) => <button key={i} className={i === img ? "is-active" : ""} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`}><img src={src} alt="" /></button>)}
              </div>
            )}
          </div>

          <div>
            {cat && <Link href={`/boutique?cat=${slugify(cat)}`} className="tc-eyebrow" style={{ textDecoration: "none" }}>{cat}{p.sousCategory?.nom ? ` · ${p.sousCategory.nom}` : ""}</Link>}
            <h1 className="tc-pdp__title">{p.nom}</h1>
            <div className="tc-pdp__price">
              <b>{fcfa(prix)}</b>
              {promo && <><s>{fcfa(p.prix)}</s><span className="tc-badge tc-badge--danger tc-badge--plain">-{Math.round((1 - Number(p.prixPromo) / Number(p.prix)) * 100)}%</span></>}
            </div>
            <div style={{ marginBottom: 18 }}>
              {out ? <span className="tc-badge tc-badge--danger">Rupture de stock</span>
                : stock <= 5 ? <span className="tc-badge tc-badge--warning">Plus que {stock} en stock</span>
                : <span className="tc-badge tc-badge--success">En stock</span>}
            </div>
            {p.description && <p className="tc-pdp__desc">{p.description}</p>}

            <div className="tc-pdp__buy">
              <div className="tc-qty tc-qty--lg">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Diminuer"><FiMinus /></button>
                <span>{qty}</span>
                <button onClick={() => setQty(stock ? Math.min(stock, qty + 1) : qty + 1)} aria-label="Augmenter"><FiPlus /></button>
              </div>
              <button className="tc-btn tc-btn--dark tc-btn--lg" style={{ flex: 1 }} disabled={out} onClick={() => add(p, qty)}><FiShoppingBag /> Ajouter au panier</button>
              <button className={`tc-btn tc-btn--ghost tc-btn--lg`} onClick={() => wish.toggle(p)} aria-label="Favoris" style={{ width: 54, padding: 0, color: wish.has(p.id) ? "var(--tc-danger)" : undefined }}>
                <FiHeart fill={wish.has(p.id) ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="tc-pdp__actions">
              <button className="tc-btn tc-btn--primary tc-btn--lg" disabled={out} onClick={buyNow}><FiZap /> Acheter maintenant</button>
              <a className="tc-btn tc-btn--wa tc-btn--lg" target="_blank" rel="noreferrer"
                href={waLink(`Bonjour ${BRAND.name}, je suis intéressé(e) par « ${p.nom} » (${fcfa(prix)}). Est-il disponible ?`)}><FaWhatsapp /> Question</a>
            </div>

            <div className="tc-pdp__meta">
              <div><FiTruck /> Livraison rapide à Cotonou et environs, confirmée par WhatsApp</div>
              <div><FiShield /> Paiement sécurisé · réduction fidélité appliquée automatiquement</div>
              <div><FiRefreshCw /> Un souci avec votre commande ? Notre équipe vous répond 7j/7</div>
              <div><button className="tc-textlink" onClick={share}><FiShare2 /> Partager ce produit</button></div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section style={{ paddingBottom: 72 }}>
            <div className="tc-head"><h2 className="tc-h2" style={{ fontSize: "1.5rem" }}>Vous aimerez aussi</h2>
              {cat && <Link href={`/boutique?cat=${slugify(cat)}`} className="tc-link-arrow">Voir la catégorie</Link>}</div>
            <div className="tc-products">{related.map((a) => <ProductCard key={a.id} a={a} />)}</div>
          </section>
        )}
      </div>
    </>
  );
}

"use client";

import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { FiHeart, FiShoppingBag, FiCheck, FiEye } from "react-icons/fi";
import type { RootState } from "@/store";
import { addItem } from "@/store/reducers/cartSlice";
import { addWishlist, removeWishlist } from "@/store/reducers/wishlistSlice";
import { showSuccessToast } from "@/components/toast-popup/Toastify";
import { articleImage, fcfa, slugify } from "@/lib/format";

export const productUrl = (id: number) => `/product-left-sidebar/?id=${id}`;

/** Ajout panier partagé (carte, fiche produit, favoris). Le panier serveur est reconstruit au checkout. */
export function useAddToCart() {
  const dispatch = useDispatch();
  return (a: any, quantity = 1) => {
    const prix = Number(a.prixPromo || a.prix || a.newPrice || 0);
    dispatch(addItem({ id: a.id, nom: a.nom || a.title, prix, image: articleImage(a), category: a.category?.nom || a.category || "", quantity, stock: a.stock != null ? Number(a.stock) : undefined }));
    showSuccessToast(`${a.nom || a.title} ajouté au panier`);
  };
}

export function useWishlistToggle() {
  const dispatch = useDispatch();
  const list = useSelector((s: RootState) => s.wishlist.wishlist);
  const has = (id: number) => list.some((i: any) => i.id === id);
  const toggle = (a: any) => {
    if (has(a.id)) { dispatch(removeWishlist(a.id)); showSuccessToast("Retiré des favoris", { icon: false }); }
    else {
      dispatch(addWishlist({ id: a.id, nom: a.nom, prix: Number(a.prixPromo || a.prix || 0), image: articleImage(a), category: a.category?.nom || "", stock: a.stock }));
      showSuccessToast("Ajouté aux favoris", { icon: false });
    }
  };
  return { has, toggle };
}

export default function ProductCard({ a }: { a: any }) {
  const add = useAddToCart();
  const wish = useWishlistToggle();
  const inCart = useSelector((s: RootState) => s.cart.items.some((i) => i.id === a.id));
  const prix = Number(a.prixPromo || a.prix || 0);
  const promo = a.prixPromo && Number(a.prixPromo) < Number(a.prix);
  const off = promo ? Math.round((1 - Number(a.prixPromo) / Number(a.prix)) * 100) : 0;
  const out = a.stock != null && Number(a.stock) <= 0;
  const cat = a.category?.nom || "";

  return (
    <article className="tc-pcard">
      <Link href={productUrl(a.id)} className="tc-pcard__media" aria-label={a.nom}>
        <img src={articleImage(a)} alt={a.nom} loading="lazy" />
        {out && <span className="tc-stock-out">Rupture de stock</span>}
      </Link>
      <div className="tc-pcard__badges">
        {promo && <span className="tc-pcard__badge">-{off}%</span>}
        {a.enVedette && !promo && <span className="tc-pcard__badge tc-pcard__badge--dark">Populaire</span>}
      </div>
      <div className="tc-pcard__tools">
        <button className={`tc-pcard__tool ${wish.has(a.id) ? "is-on" : ""}`} onClick={() => wish.toggle(a)} aria-label="Ajouter aux favoris" title="Favoris">
          <FiHeart fill={wish.has(a.id) ? "currentColor" : "none"} />
        </button>
        <Link href={productUrl(a.id)} className="tc-pcard__tool" aria-label="Voir le produit" title="Voir"><FiEye /></Link>
      </div>
      <div className="tc-pcard__body">
        {cat && <Link href={`/boutique?cat=${slugify(cat)}`} className="tc-pcard__cat">{cat}</Link>}
        <Link href={productUrl(a.id)} className="tc-pcard__name">{a.nom}</Link>
        <div className="tc-pcard__foot">
          <div className="tc-price"><b>{fcfa(prix)}</b>{promo && <s>{fcfa(a.prix)}</s>}</div>
          <button className={`tc-add ${inCart ? "is-in" : ""}`} onClick={() => add(a)} disabled={out} aria-label={inCart ? "Ajouter encore" : "Ajouter au panier"} title={out ? "Indisponible" : "Ajouter au panier"}>
            {inCart ? <FiCheck /> : <FiShoppingBag />}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductSkeletons({ n = 8 }: { n?: number }) {
  return <>{Array.from({ length: n }).map((_, i) => <div key={i} className="tc-skel" style={{ aspectRatio: "3/4" }} />)}</>;
}

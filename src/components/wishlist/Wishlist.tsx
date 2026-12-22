"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiHeart, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import type { RootState } from "@/store";
import { addItem } from "@/store/reducers/cartSlice";
import { removeWishlist } from "@/store/reducers/wishlistSlice";
import { showSuccessToast } from "../toast-popup/Toastify";
import { fcfa } from "@/lib/format";

const Wishlist = () => {
  const items = useSelector((s: RootState) => s.wishlist.wishlist);
  const dispatch = useDispatch();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const toCart = (w: any) => {
    dispatch(addItem({ id: w.id, nom: w.nom, prix: Number(w.prix || 0), image: w.image || "", category: w.category || "", quantity: 1, stock: w.stock }));
    showSuccessToast("Ajouté au panier");
  };

  if (!items.length) {
    return (
      <div className="tc-container">
        <div className="tc-empty" style={{ padding: "80px 20px" }}>
          <div className="tc-empty__ico"><FiHeart /></div>
          <h3>Aucun favori pour le moment</h3>
          <p>Cliquez sur le cœur d'un produit pour le retrouver ici.</p>
          <Link href="/boutique" className="tc-btn tc-btn--primary">Découvrir la boutique</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="tc-container" style={{ paddingBottom: 72 }}>
      <div className="tc-toolbar">
        <span className="tc-toolbar__count"><b>{items.length}</b> produit{items.length > 1 ? "s" : ""} en favoris</span>
        <button className="tc-btn tc-btn--primary tc-btn--sm" onClick={() => { items.forEach(toCart); }}><FiShoppingBag /> Tout ajouter au panier</button>
      </div>
      <div className="tc-products">
        {items.map((w) => {
          const out = w.stock != null && Number(w.stock) <= 0;
          return (
            <article className="tc-pcard" key={w.id}>
              <Link href={`/product-left-sidebar/?id=${w.id}`} className="tc-pcard__media"><img src={w.image || "/assets/img/common/about.png"} alt={w.nom} loading="lazy" /></Link>
              <div className="tc-pcard__tools" style={{ opacity: 1, transform: "none" }}>
                <button className="tc-pcard__tool" onClick={() => dispatch(removeWishlist(w.id))} aria-label="Retirer des favoris" title="Retirer"><FiTrash2 /></button>
              </div>
              <div className="tc-pcard__body">
                {w.category && <span className="tc-pcard__cat">{w.category}</span>}
                <Link href={`/product-left-sidebar/?id=${w.id}`} className="tc-pcard__name">{w.nom}</Link>
                <div className="tc-pcard__foot">
                  <div className="tc-price"><b>{fcfa(w.prix)}</b></div>
                  <button className="tc-add" disabled={out} onClick={() => toCart(w)} aria-label="Ajouter au panier"><FiShoppingBag /></button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default Wishlist;

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiLock, FiGift, FiLink, FiArrowLeft, FiTruck, FiShield } from "react-icons/fi";
import type { RootState } from "@/store";
import { clearCart, removeItem, updateQuantity } from "@/store/reducers/cartSlice";
import { showSuccessToast } from "../toast-popup/Toastify";
import { fcfa } from "@/lib/format";
import { useLoyalty } from "@/lib/useLoyalty";
import { getCartSessionId, syncCartToBackend } from "@/lib/cartSync";

const Cart = () => {
  const items = useSelector((s: RootState) => s.cart.items);
  const sessionId = useSelector((s: RootState) => s.cart.sessionId);
  const isAuth = useSelector((s: RootState) => s.registration.isAuthenticated);
  const dispatch = useDispatch();
  const subTotal = items.reduce((s, i) => s + Number(i.prix || 0) * i.quantity, 0);
  const { loyalty, pct, remise, total } = useLoyalty(subTotal);
  const [sharing, setSharing] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const qty = (id: number, q: number) => (q < 1 ? dispatch(removeItem(id)) : dispatch(updateQuantity({ id, quantity: q })));

  // Le lien partagé lit le panier serveur : on le synchronise d'abord pour qu'il soit exact.
  const share = async () => {
    setSharing(true);
    try {
      const sid = getCartSessionId(sessionId);
      await syncCartToBackend(sid, items);
      await navigator.clipboard.writeText(`${window.location.origin}/panier-partage/?sid=${sid}`);
      showSuccessToast("Lien du panier copié !");
    } catch {
      showSuccessToast("Impossible de copier le lien");
    } finally { setSharing(false); }
  };

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="tc-container">
        <div className="tc-empty" style={{ padding: "80px 20px" }}>
          <div className="tc-empty__ico"><FiShoppingBag /></div>
          <h3>Votre panier est vide</h3>
          <p>Parcourez notre catalogue et ajoutez vos produits préférés.</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/boutique" className="tc-btn tc-btn--primary">Voir la boutique</Link>
            <Link href="/abonnements" className="tc-btn tc-btn--ghost">Abonnements streaming</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tc-container">
      <div className="tc-cart">
        <div>
          <div className="tc-card">
            <div className="tc-card__pad" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--tc-line)", paddingBottom: 16 }}>
              <h2 className="tc-card__title" style={{ margin: 0 }}>Articles ({items.reduce((n, i) => n + i.quantity, 0)})</h2>
              <button className="tc-link-danger" onClick={() => dispatch(clearCart())}><FiTrash2 /> Vider le panier</button>
            </div>
            {items.map((it) => (
              <div className="tc-line-item" key={it.id}>
                <img src={it.image || "/assets/img/common/about.png"} alt="" />
                <div style={{ minWidth: 0 }}>
                  {it.packId ? <span className="tc-line-item__name">{it.nom}</span> : <Link href={`/product-left-sidebar/?id=${it.id}`} className="tc-line-item__name">{it.nom}</Link>}
                  <span className="tc-line-item__sub">{it.packId ? "Pack composé" : it.category || ""} · {fcfa(it.prix)} / unité</span>
                  <div style={{ marginTop: 8 }}><button className="tc-link-danger" onClick={() => dispatch(removeItem(it.id))}><FiTrash2 /> Retirer</button></div>
                </div>
                <div className="tc-line-item__right">
                  <div className="tc-qty">
                    <button onClick={() => qty(it.id, it.quantity - 1)} aria-label="Diminuer"><FiMinus size={13} /></button>
                    <span>{it.quantity}</span>
                    <button onClick={() => qty(it.id, it.quantity + 1)} disabled={!!it.stock && it.quantity >= it.stock} aria-label="Augmenter"><FiPlus size={13} /></button>
                  </div>
                  <b style={{ color: "var(--tc-ink)" }}>{fcfa(Number(it.prix) * it.quantity)}</b>
                </div>
              </div>
            ))}
          </div>
          <Link href="/boutique" className="tc-link-arrow" style={{ marginTop: 18 }}><FiArrowLeft /> Continuer mes achats</Link>
        </div>

        <aside className="tc-summary">
          <div className="tc-card tc-card__pad">
            <h3 className="tc-card__title">Récapitulatif</h3>
            <div className="tc-total-row"><span>Sous-total</span><b>{fcfa(subTotal)}</b></div>
            {pct > 0 && <div className="tc-total-row" style={{ color: "var(--tc-primary)" }}><span>Réduction fidélité ({pct}%)</span><b>-{fcfa(remise)}</b></div>}
            <div className="tc-total-row"><span>Livraison</span><span style={{ color: "var(--tc-muted)" }}>Confirmée sur WhatsApp</span></div>
            <div className="tc-total-row tc-total-row--big"><span>Total</span><span>{fcfa(total)}</span></div>

            <div className="tc-loyalty">
              <FiGift />{" "}
              {!isAuth ? <><Link href="/login?redirect=/cart" className="tc-textlink">Connectez-vous</Link> pour profiter de vos réductions fidélité.</>
                : !loyalty ? "Chargement de vos avantages…"
                : loyalty.statut === "vip" ? <b>Statut VIP</b>
                : pct > 0 ? <>Réduction de <b>{pct}%</b> appliquée · {loyalty.remainingUses}/5 utilisation(s) restante(s) à ce palier.</>
                : <>Vous avez <b>{Number(loyalty.points || 0).toFixed(2)} pts</b>. Réduction active dès 2 points. <Link href="/compte/fidelite" className="tc-textlink">Saisir un code</Link></>}
            </div>

            <Link href="/checkout" className="tc-btn tc-btn--primary tc-btn--block tc-btn--lg"><FiLock /> Passer la commande</Link>
            <button className="tc-btn tc-btn--ghost tc-btn--block" style={{ marginTop: 10 }} onClick={share} disabled={sharing}><FiLink /> {sharing ? "Préparation…" : "Partager ce panier"}</button>
            <div style={{ display: "grid", gap: 8, marginTop: 18, fontSize: ".8rem", color: "var(--tc-muted)" }}>
              <span><FiShield /> Commande confirmée par notre équipe avant livraison</span>
              <span><FiTruck /> Livraison rapide à Cotonou et environs</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Cart;

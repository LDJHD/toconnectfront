"use client";

import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { FiX, FiTrash2, FiShoppingBag, FiMinus, FiPlus, FiLock } from "react-icons/fi";
import type { RootState } from "@/store";
import { removeItem, updateQuantity } from "@/store/reducers/cartSlice";
import { fcfa } from "@/lib/format";

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = useSelector((s: RootState) => s.cart.items);
  const dispatch = useDispatch();
  const subTotal = items.reduce((s, i) => s + Number(i.prix || 0) * i.quantity, 0);
  const count = items.reduce((n, i) => n + i.quantity, 0);

  const qty = (id: number, q: number) => (q < 1 ? dispatch(removeItem(id)) : dispatch(updateQuantity({ id, quantity: q })));

  return (
    <>
      {open && <div className="tc-overlay" onClick={onClose} />}
      <aside className={`tc-drawer tc-drawer--right ${open ? "is-open" : ""}`} aria-hidden={!open} aria-label="Panier">
        <div className="tc-drawer__head">
          <h4>Mon panier {count > 0 && <span style={{ color: "var(--tc-muted)", fontWeight: 600 }}>({count})</span>}</h4>
          <button className="tc-close" onClick={onClose} aria-label="Fermer le panier"><FiX /></button>
        </div>
        <div className="tc-drawer__body">
          {items.length === 0 ? (
            <div className="tc-empty" style={{ padding: "48px 0" }}>
              <div className="tc-empty__ico"><FiShoppingBag /></div>
              <h3>Votre panier est vide</h3>
              <p>Découvrez nos produits et nos offres streaming.</p>
              <Link href="/boutique" className="tc-btn tc-btn--primary" onClick={onClose}>Voir la boutique</Link>
            </div>
          ) : items.map((it) => (
            <div className="tc-mini-item" key={it.id}>
              <img src={it.image || "/assets/img/common/about.png"} alt="" />
              <div style={{ flex: 1, minWidth: 0 }}>
                {it.packId ? <span className="tc-mini-item__name">{it.nom}</span> : <Link href={`/product-left-sidebar/?id=${it.id}`} className="tc-mini-item__name" onClick={onClose}>{it.nom}</Link>}
                <div style={{ fontSize: ".82rem", color: "var(--tc-muted)", margin: "4px 0 8px" }}>{fcfa(it.prix)}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div className="tc-qty">
                    <button onClick={() => qty(it.id, it.quantity - 1)} aria-label="Diminuer"><FiMinus size={13} /></button>
                    <span>{it.quantity}</span>
                    <button onClick={() => qty(it.id, it.quantity + 1)} aria-label="Augmenter" disabled={!!it.stock && it.quantity >= it.stock}><FiPlus size={13} /></button>
                  </div>
                  <b style={{ fontSize: ".9rem", color: "var(--tc-ink)" }}>{fcfa(Number(it.prix) * it.quantity)}</b>
                </div>
              </div>
              <button className="tc-link-danger" onClick={() => dispatch(removeItem(it.id))} aria-label="Retirer"><FiTrash2 /></button>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <div className="tc-drawer__foot">
            <div className="tc-total-row"><span>Sous-total</span><b style={{ fontSize: "1.1rem", color: "var(--tc-ink)" }}>{fcfa(subTotal)}</b></div>
            <p style={{ fontSize: ".78rem", color: "var(--tc-muted)", margin: "0 0 14px" }}>Réduction fidélité et livraison calculées à l'étape suivante.</p>
            <div style={{ display: "grid", gap: 10 }}>
              <Link href="/checkout" className="tc-btn tc-btn--primary tc-btn--block" onClick={onClose}><FiLock /> Commander</Link>
              <Link href="/cart" className="tc-btn tc-btn--ghost tc-btn--block" onClick={onClose}>Voir le panier</Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}

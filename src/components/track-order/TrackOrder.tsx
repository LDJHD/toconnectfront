"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FiSearch, FiPackage } from "react-icons/fi";

export default function TrackOrder() {
  const router = useRouter();
  const [numero, setNumero] = useState("");
  return (
    <section className="tc-section--tight">
      <div className="tc-container" style={{ maxWidth: 560 }}>
        <div className="tc-card tc-card__pad" style={{ textAlign: "center" }}>
          <div className="tc-empty__ico" style={{ margin: "0 auto 16px" }}><FiPackage /></div>
          <h2 style={{ fontSize: "1.3rem", fontWeight: 800 }}>Où en est ma commande ?</h2>
          <p style={{ color: "var(--tc-muted)", marginBottom: 20 }}>Le numéro commence par <b>CMD-</b> et figure dans votre message WhatsApp de confirmation.</p>
          <form onSubmit={(e) => { e.preventDefault(); if (numero.trim()) router.push(`/commande/${encodeURIComponent(numero.trim().toUpperCase())}`); }} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input className="tc-input" style={{ flex: 1, minWidth: 220 }} value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="CMD-1700000000000-ABC123" aria-label="Numéro de commande" />
            <button className="tc-btn tc-btn--primary"><FiSearch /> Suivre</button>
          </form>
          <p style={{ fontSize: ".85rem", color: "var(--tc-muted)", marginTop: 18, marginBottom: 0 }}>
            Vous avez un compte ? Retrouvez toutes vos commandes dans <Link href="/compte/commandes" className="tc-textlink">votre espace client</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}

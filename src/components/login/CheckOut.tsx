"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { FiLock, FiGift, FiShoppingBag, FiUser, FiMapPin, FiCheck } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import type { RootState } from "@/store";
import { clearCart } from "@/store/reducers/cartSlice";
import { showErrorToast, showSuccessToast } from "../toast-popup/Toastify";
import Breadcrumb from "../breadcrumb/Breadcrumb";
import { commandesService } from "@/lib/services/commandes";
import { getCartSessionId, syncCartToBackend } from "@/lib/cartSync";
import { getUserSession } from "@/lib/session";
import { useLoyalty } from "@/lib/useLoyalty";
import { apiError, fcfa } from "@/lib/format";
import { BRAND } from "@/lib/brand";

const VILLES = ["Cotonou", "Abomey-Calavi", "Porto-Novo", "Ouidah", "Parakou", "Autre"];

const buildMessage = (f: any, items: any[], sub: number, pct: number, remise: number, total: number, numero: string, link: string) => {
  const lignes = items.map((i) => `• ${i.nom} x${i.quantity} = ${fcfa(Number(i.prix) * i.quantity)}`).join("\n");
  const adresse = [f.adresse, f.ville].filter(Boolean).join(", ");
  return (
    `*COMMANDE ${BRAND.name.toUpperCase()}*\n` +
    (numero ? `*N° :* ${numero}\n` : "") +
    `\n*Nom :* ${f.nom}\n*Téléphone :* ${f.telephone}\n` +
    (adresse ? `*Adresse :* ${adresse}\n` : "") +
    (f.notes ? `*Notes :* ${f.notes}\n` : "") +
    `\n*Détails :*\n${lignes}\n\n` +
    (pct > 0 ? `Sous-total : ${fcfa(sub)}\nRéduction fidélité (${pct}%) : -${fcfa(remise)}\n` : "") +
    `*TOTAL : ${fcfa(total)}*\n\n*Suivi de la commande :*\n${link}`
  );
};

const CheckOut = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const items = useSelector((s: RootState) => s.cart.items);
  const sessionId = useSelector((s: RootState) => s.cart.sessionId);
  const subTotal = items.reduce((s, i) => s + Number(i.prix || 0) * i.quantity, 0);
  const { loyalty, pct, remise, total } = useLoyalty(subTotal);
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [f, setF] = useState({ nom: "", email: "", telephone: "", adresse: "", ville: "Cotonou", notes: "" });

  useEffect(() => {
    setMounted(true);
    const u = getUserSession();
    if (!u) return;
    const ut = u.utilisateur || ({} as any);
    const clean = (v?: string) => (v && v !== "Non défini" ? v : "");
    setF((p) => ({ ...p, nom: clean(ut.nom) || p.nom, email: ut.email || u.email || p.email, telephone: clean(ut.telephone) || p.telephone }));
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: "" });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (f.nom.trim().length < 2) e.nom = "Indiquez votre nom complet";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Email invalide";
    if (f.telephone.replace(/\D/g, "").length < 8) e.telephone = "Numéro invalide (8 chiffres minimum)";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!items.length) return showErrorToast("Votre panier est vide.");
    if (!validate()) return showErrorToast("Merci de corriger les champs indiqués.");

    // Fenêtre ouverte pendant le clic pour éviter le blocage des popups après l'appel API.
    let popup: Window | null = null;
    try { popup = window.open("", "_blank"); } catch { popup = null; }

    setSubmitting(true);
    try {
      const sid = getCartSessionId(sessionId);
      // Correctif : le panier serveur est reconstruit à l'identique du panier affiché.
      await syncCartToBackend(sid, items);
      const res = await commandesService.create({
        sessionId: sid,
        utilisateurNom: f.nom.trim(),
        utilisateurEmail: f.email.trim(),
        utilisateurTelephone: f.telephone.trim(),
        adresseLivraison: [f.adresse.trim(), f.ville].filter(Boolean).join(", "),
        notes: f.notes.trim() || undefined,
      });
      const cmd = res.data?.commande || {};
      const numero = cmd.numero || "";
      const finalTotal = Number(cmd.montantFinal ?? total);
      const finalPct = Number(cmd.reductionPourcentage ?? pct);
      const finalRemise = Number(cmd.reductionMontant ?? remise);
      const link = `${window.location.origin}/commande/${numero}`;
      const url = `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(buildMessage(f, items, subTotal, finalPct, finalRemise, finalTotal, numero, link))}`;

      if (popup && !popup.closed) { try { popup.location.href = url; } catch { popup.close(); window.open(url, "_blank"); } }
      else window.open(url, "_blank");

      dispatch(clearCart());
      showSuccessToast("Commande enregistrée ! Finalisez sur WhatsApp.");
      router.push(numero ? `/commande/${numero}` : "/compte/commandes");
    } catch (err) {
      if (popup && !popup.closed) popup.close();
      showErrorToast(apiError(err, "Erreur lors de la création de la commande"));
    } finally { setSubmitting(false); }
  };

  if (!mounted) return null;

  if (!items.length) {
    return (
      <>
        <Breadcrumb title="Commande" />
        <div className="tc-empty" style={{ padding: "80px 20px" }}>
          <div className="tc-empty__ico"><FiShoppingBag /></div>
          <h3>Votre panier est vide</h3>
          <p>Ajoutez des produits avant de passer commande.</p>
          <Link href="/boutique" className="tc-btn tc-btn--primary">Retour à la boutique</Link>
        </div>
      </>
    );
  }

  const field = (k: keyof typeof f, label: string, props: any = {}) => (
    <div className="tc-field">
      <label className="tc-label" htmlFor={`co-${k}`}>{label}</label>
      <input id={`co-${k}`} className="tc-input" value={f[k]} onChange={set(k)} style={errors[k] ? { borderColor: "var(--tc-danger)" } : undefined} {...props} />
      {errors[k] && <div className="tc-hint" style={{ color: "var(--tc-danger)" }}>{errors[k]}</div>}
    </div>
  );

  return (
    <>
      <Breadcrumb title="Finaliser ma commande" crumbs={[{ label: "Panier", href: "/cart" }, { label: "Commande" }]} />
      <div className="tc-container">
        <div className="tc-steps" style={{ marginTop: 8 }}>
          <span className="tc-step is-done"><i><FiCheck /></i>Panier</span><span className="tc-step-sep" style={{ background: "var(--tc-primary)" }} />
          <span className="tc-step is-current"><i>2</i>Informations</span><span className="tc-step-sep" />
          <span className="tc-step"><i>3</i>Confirmation WhatsApp</span>
        </div>
        <form className="tc-cart" style={{ paddingTop: 0 }} onSubmit={submit} noValidate>
          <div style={{ display: "grid", gap: 20 }}>
            <div className="tc-card tc-card__pad">
              <h3 className="tc-card__title"><FiUser /> Vos coordonnées</h3>
              {!getUserSession() && (
                <div className="tc-loyalty" style={{ marginTop: 0 }}>Déjà client ? <Link href="/login?redirect=/checkout" className="tc-textlink">Connectez-vous</Link> pour pré-remplir et appliquer vos réductions fidélité.</div>
              )}
              <div className="db-form-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0 16px" }}>
                {field("nom", "Nom complet *", { placeholder: "Prénom Nom", autoComplete: "name" })}
                {field("telephone", "Téléphone / WhatsApp *", { placeholder: "+229 XX XX XX XX", autoComplete: "tel", type: "tel" })}
              </div>
              {field("email", "Email *", { placeholder: "vous@exemple.com", autoComplete: "email", type: "email" })}
            </div>
            <div className="tc-card tc-card__pad">
              <h3 className="tc-card__title"><FiMapPin /> Livraison</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0 16px" }}>
                <div className="tc-field">
                  <label className="tc-label" htmlFor="co-ville">Ville</label>
                  <select id="co-ville" className="tc-select" value={f.ville} onChange={set("ville")}>{VILLES.map((v) => <option key={v}>{v}</option>)}</select>
                </div>
                {field("adresse", "Quartier / repère", { placeholder: "Ex : Fidjrossè, près de l'église", autoComplete: "street-address" })}
              </div>
              <div className="tc-field">
                <label className="tc-label" htmlFor="co-notes">Instructions (facultatif)</label>
                <textarea id="co-notes" className="tc-textarea" rows={3} value={f.notes} onChange={set("notes")} placeholder="Horaires de livraison, précisions…" />
              </div>
            </div>
          </div>

          <aside className="tc-summary">
            <div className="tc-card tc-card__pad">
              <h3 className="tc-card__title">Votre commande</h3>
              <div style={{ maxHeight: 260, overflowY: "auto", marginBottom: 10 }}>
                {items.map((i) => (
                  <div key={i.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "8px 0" }}>
                    <div style={{ position: "relative" }}>
                      <img src={i.image || "/assets/img/common/about.png"} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover", background: "var(--tc-bg)" }} />
                      <span className="tc-count" style={{ top: -6, left: 38 }}>{i.quantity}</span>
                    </div>
                    <div style={{ flex: 1, fontSize: ".86rem", fontWeight: 600, color: "var(--tc-ink)", lineHeight: 1.3 }}>{i.nom}</div>
                    <b style={{ fontSize: ".88rem" }}>{fcfa(Number(i.prix) * i.quantity)}</b>
                  </div>
                ))}
              </div>
              <div className="tc-total-row"><span>Sous-total</span><b>{fcfa(subTotal)}</b></div>
              {pct > 0 && <div className="tc-total-row" style={{ color: "var(--tc-primary)" }}><span>Réduction fidélité ({pct}%)</span><b>-{fcfa(remise)}</b></div>}
              <div className="tc-total-row"><span>Livraison</span><span style={{ color: "var(--tc-muted)" }}>À confirmer</span></div>
              <div className="tc-total-row tc-total-row--big"><span>Total</span><span>{fcfa(total)}</span></div>
              {loyalty && pct === 0 && loyalty.statut !== "vip" && (
                <div className="tc-loyalty"><FiGift /> {Number(loyalty.points || 0).toFixed(2)} pts — réduction active dès 2 points.</div>
              )}
              <button type="submit" className="tc-btn tc-btn--wa tc-btn--block tc-btn--lg" style={{ marginTop: 16 }} disabled={submitting}>
                {submitting ? <span className="spinner-border spinner-border-sm" /> : <FaWhatsapp />} Valider et envoyer sur WhatsApp
              </button>
              <p style={{ fontSize: ".78rem", color: "var(--tc-muted)", textAlign: "center", margin: "12px 0 0" }}>
                <FiLock /> Votre commande est enregistrée, puis WhatsApp s'ouvre avec le récapitulatif. Un conseiller confirme la livraison.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </>
  );
};

export default CheckOut;

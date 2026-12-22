"use client";

import Link from "next/link";
import { useState } from "react";
import { FiChevronDown, FiTv, FiShoppingBag, FiGift } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { BRAND, waLink } from "@/lib/brand";

const GROUPS = [
  {
    id: "streaming", label: "Abonnements streaming", icon: <FiTv />,
    items: [
      { q: "Comment fonctionne un abonnement ?", a: "Vous choisissez une plateforme (Netflix, Prime Video, Spotify…) et une durée, vous payez en ligne, puis vous recevez l'email du compte, le mot de passe, votre profil et son code PIN. Ces informations sont envoyées par email, par WhatsApp et restent visibles dans votre espace client." },
      { q: "En combien de temps je reçois mes accès ?", a: "Les accès sont envoyés automatiquement dès que le paiement est confirmé, en général en quelques minutes." },
      { q: "Puis-je partager mon profil ?", a: "Non. Chaque profil est attribué à un client avec son propre code PIN. Merci de ne pas modifier le mot de passe du compte ni les autres profils : cela peut entraîner la suspension de l'accès." },
      { q: "Comment renouveler mon abonnement ?", a: "Depuis votre espace client, rubrique « Mes abonnements », cliquez sur « Renouveler ». Vous conservez le même compte et le même profil. Un rappel vous est envoyé avant l'expiration." },
      { q: "Que faire si mon accès ne marche plus ?", a: "Écrivez-nous sur WhatsApp en indiquant l'email utilisé lors de la souscription : notre équipe intervient rapidement, 7j/7." },
    ],
  },
  {
    id: "boutique", label: "Boutique & livraison", icon: <FiShoppingBag />,
    items: [
      { q: "Comment passer une commande ?", a: "Ajoutez vos produits au panier, renseignez vos coordonnées, puis validez : la commande est enregistrée et WhatsApp s'ouvre avec le récapitulatif. Un conseiller vous confirme la livraison et le paiement." },
      { q: "Où livrez-vous ?", a: "Nous livrons à Cotonou et dans les environs (Abomey-Calavi, Porto-Novo, Ouidah…). Pour les autres villes, contactez-nous pour connaître les modalités." },
      { q: "Comment suivre ma commande ?", a: "Chaque commande a un numéro et une page de suivi. Vous la retrouvez dans votre espace client ou via « Suivre ma commande » avec votre numéro." },
      { q: "Puis-je composer mon propre pack alimentaire ?", a: "Oui : la page « Composer mon pack » vous permet de choisir les articles et les quantités. Le pack est ajouté à votre panier comme un produit." },
    ],
  },
  {
    id: "fidelite", label: "Fidélité & compte", icon: <FiGift />,
    items: [
      { q: "Comment fonctionnent les codes fidélité ?", a: "Chaque code saisi dans votre espace ajoute 0,05 point. Votre réduction correspond à la partie entière de vos points (en %) et s'active à partir de 2 %. Elle est utilisable 5 fois par palier, jusqu'au statut VIP à 15 %." },
      { q: "La réduction est-elle appliquée automatiquement ?", a: "Oui, si vous êtes connecté, la réduction est calculée dans le panier et au moment de la commande." },
      { q: "Comment me connecter sans mot de passe ?", a: "Saisissez votre email sur la page de connexion : vous recevez un code à usage unique. Votre compte est créé automatiquement à la première connexion ou souscription." },
    ],
  },
];

export default function Faq() {
  const [open, setOpen] = useState<string>("streaming-0");
  return (
    <div className="tc-container" style={{ paddingBottom: 72 }}>
      <div className="tc-faq">
        <aside className="tc-faq__nav">
          {GROUPS.map((g) => <a key={g.id} href={`#${g.id}`}>{g.icon} {g.label}</a>)}
          <div className="tc-card tc-card__pad" style={{ marginTop: 16 }}>
            <b style={{ display: "block", marginBottom: 6 }}>Pas trouvé votre réponse ?</b>
            <p style={{ color: "var(--tc-muted)", fontSize: ".86rem", margin: "0 0 14px" }}>Notre équipe répond 7j/7 sur WhatsApp.</p>
            <a className="tc-btn tc-btn--wa tc-btn--block" href={waLink(`Bonjour ${BRAND.name}, j'ai une question.`)} target="_blank" rel="noreferrer"><FaWhatsapp /> Nous écrire</a>
          </div>
        </aside>
        <div>
          {GROUPS.map((g) => (
            <section key={g.id} id={g.id} style={{ marginBottom: 36, scrollMarginTop: 90 }}>
              <h2 className="tc-faq__title">{g.icon} {g.label}</h2>
              {g.items.map((it, i) => {
                const k = `${g.id}-${i}`;
                const isOpen = open === k;
                return (
                  <div key={k} className={`tc-faq__item ${isOpen ? "is-open" : ""}`}>
                    <button className="tc-faq__q" onClick={() => setOpen(isOpen ? "" : k)} aria-expanded={isOpen}>
                      <span>{it.q}</span><FiChevronDown />
                    </button>
                    {isOpen && <div className="tc-faq__a">{it.a}</div>}
                  </div>
                );
              })}
            </section>
          ))}
          <p style={{ color: "var(--tc-muted)", fontSize: ".9rem" }}>Voir aussi : <Link href="/abonnements" className="tc-textlink">nos abonnements</Link> · <Link href="/contact-us" className="tc-textlink">nous contacter</Link></p>
        </div>
      </div>
    </div>
  );
}

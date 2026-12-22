"use client";

import Link from "next/link";
import { FiMapPin, FiPhone, FiMail, FiClock, FiArrowRight } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { BRAND, SHOP_CATEGORIES, waLink } from "@/lib/brand";

export default function SiteFooter() {
  return (
    <footer className="tc-footer">
      <div className="tc-footer__news">
        <div className="tc-container">
          <div>
            <h3>Une question avant de commander ?</h3>
            <p>Notre équipe vous répond sur WhatsApp 7j/7, généralement en quelques minutes.</p>
          </div>
          <a href={waLink(`Bonjour ${BRAND.name}, j'ai une question.`)} target="_blank" rel="noreferrer" className="tc-btn tc-btn--wa tc-btn--lg"><FaWhatsapp /> Discuter sur WhatsApp</a>
        </div>
      </div>
      <div className="tc-container">
        <div className="tc-footer__grid">
          <div className="tc-footer__about">
            <img src={BRAND.logoWhite} alt={BRAND.name} style={{ height: 30 }} />
            <p>{BRAND.description}</p>
            <div className="tc-socials">
              <a href={waLink()} target="_blank" rel="noreferrer" aria-label="WhatsApp"><FaWhatsapp /></a>
              <a href={`mailto:${BRAND.email}`} aria-label="Email"><FiMail /></a>
            </div>
          </div>
          <div>
            <h5>Boutique</h5>
            <ul>
              {SHOP_CATEGORIES.slice(0, 6).map((c) => <li key={c.slug}><Link href={`/boutique?cat=${c.slug}`}>{c.nom}</Link></li>)}
              <li><Link href="/composer-pack">Composer mon pack</Link></li>
            </ul>
          </div>
          <div>
            <h5>Mon compte</h5>
            <ul>
              <li><Link href="/compte">Espace client</Link></li>
              <li><Link href="/compte/abonnements">Mes abonnements</Link></li>
              <li><Link href="/compte/commandes">Mes commandes</Link></li>
              <li><Link href="/compte/fidelite">Codes fidélité</Link></li>
              <li><Link href="/track-order">Suivre une commande</Link></li>
              <li><Link href="/faq">Questions fréquentes</Link></li>
            </ul>
          </div>
          <div>
            <h5>Contact</h5>
            <ul className="tc-footer__contact">
              <li><FiMapPin /> {BRAND.city}</li>
              <li><FiPhone /> <a href={`tel:+${BRAND.whatsapp}`}>{BRAND.whatsappDisplay}</a></li>
              <li><FiMail /> <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></li>
              <li><FiClock /> Lun – Dim : 8h – 21h</li>
              <li><Link href="/contact-us" style={{ color: "#6fd3a5", fontWeight: 700 }}>Nous écrire <FiArrowRight /></Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="tc-footer__bottom">
        <div className="tc-container">
          <span>© {new Date().getFullYear()} {BRAND.name}. Tous droits réservés.</span>
          <div className="tc-pay"><span>MTN MoMo</span><span>Moov Money</span><span>Visa</span><span>Mastercard</span></div>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { useEffect } from "react";
import { FaWhatsapp } from "react-icons/fa";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import Toastify from "../../toast-popup/Toastify";
import VisitorServiceModal from "@/components/common/VisitorServiceModal";
import { waLink } from "@/lib/brand";

function LayoutOne({ children }: { children: React.ReactNode }) {
  // Feuille du template conservée pour les pages historiques (composer pack, FAQ…).
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "/assets/css/demo-1.css";
    link.rel = "stylesheet";
    document.head.prepend(link);
    return () => { document.head.removeChild(link); };
  }, []);

  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <a href={waLink()} target="_blank" rel="noopener noreferrer" className="tc-wa-float" aria-label="Contacter sur WhatsApp" title="Contacter sur WhatsApp">
        <FaWhatsapp />
      </a>
      <SiteFooter />
      <Toastify />
      <VisitorServiceModal />
    </>
  );
}

export default LayoutOne;

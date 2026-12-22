"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Fine barre de progression lors des changements de page.
 * Remplace l'ancien écran de chargement plein écran qui bloquait la navigation 1 s à chaque clic.
 */
export function GlobalLoader() {
  const pathname = usePathname();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    setWidth(30);
    const t1 = setTimeout(() => setWidth(80), 120);
    const t2 = setTimeout(() => setWidth(100), 320);
    const t3 = setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 620);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [pathname]);

  return <div className="tc-progress" style={{ width: `${width}%`, opacity: visible ? 1 : 0 }} aria-hidden />;
}

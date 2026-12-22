"use client";

import { useMemo, useState } from "react";
import { FiRefreshCw, FiEye, FiDownload } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { PageHeader, DataTable, Btn, Badge, IconAction, Modal, UserCell, Segmented, OrderStatusBadge } from "@/components/dashboard/ui";
import { dateFr, fcfa } from "@/lib/format";
import { useAdminList, isAboActive, planOf } from "../data";

export default function AdminUtilisateurs() {
  const { rows, loading, refresh } = useAdminList("/utilisateurs");
  const { rows: abos } = useAdminList("/abonnements");
  const { rows: cmds } = useAdminList("/commandes");
  const [detail, setDetail] = useState<any>(null);
  const [seg, setSeg] = useState<"all" | "abonnes" | "vip" | "points">("all");

  const enriched = useMemo(() => rows.map((u) => {
    const uAbos = abos.filter((a) => a.utilisateurId === u.id);
    const uCmds = cmds.filter((c) => c.utilisateurId === u.id || c.utilisateurEmail === u.email);
    return {
      ...u, abos: uAbos, cmds: uCmds, actifs: uAbos.filter(isAboActive).length,
      depense: uCmds.filter((c) => c.statut !== "annulee").reduce((s, c) => s + Number(c.montantFinal || 0), 0),
    };
  }), [rows, abos, cmds]);

  const filtered = enriched.filter((u) =>
    seg === "abonnes" ? u.actifs > 0 : seg === "vip" ? u.statut === "vip" : seg === "points" ? Number(u.points) >= 2 : true);

  const exportCsv = () => {
    const csv = [["Nom", "Email", "Telephone", "Points", "Statut", "Abonnements actifs", "Depense", "Inscription"],
      ...filtered.map((u) => [u.nom, u.email, u.telephone, Number(u.points || 0).toFixed(2), u.statut || "normal", u.actifs, u.depense, dateFr(u.createdAt)])]
      .map((l) => l.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `clients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const wa = (u: any) => window.open(`https://wa.me/${String(u.telephone || "").replace(/\D/g, "")}`, "_blank");
  const validPhone = (t?: string) => !!t && t !== "Non défini" && t.replace(/\D/g, "").length >= 8;

  return (
    <>
      <PageHeader title="Utilisateurs" subtitle={`${rows.length} clients inscrits`} actions={<>
        <Btn variant="ghost" onClick={exportCsv}><FiDownload /> Exporter</Btn>
        <Btn variant="ghost" onClick={refresh} loading={loading}><FiRefreshCw /> Actualiser</Btn>
      </>} />
      <DataTable
        rows={filtered}
        loading={loading}
        onRowClick={setDetail}
        searchKeys={[(r) => r.nom, (r) => r.email, (r) => r.telephone]}
        toolbar={<Segmented value={seg} onChange={setSeg} options={[
          { value: "all", label: "Tous", count: enriched.length },
          { value: "abonnes", label: "Abonnés actifs", count: enriched.filter((u) => u.actifs > 0).length },
          { value: "points", label: "Réduction dispo", count: enriched.filter((u) => Number(u.points) >= 2).length },
          { value: "vip", label: "VIP", count: enriched.filter((u) => u.statut === "vip").length },
        ]} />}
        columns={[
          { key: "u", header: "Client", render: (u) => <UserCell name={u.nom} sub={u.email} /> },
          { key: "t", header: "Téléphone", render: (u) => (validPhone(u.telephone) ? u.telephone : "—") },
          { key: "p", header: "Points", render: (u) => <><span className="db-cell-main">{Number(u.points || 0).toFixed(2)}</span>{u.statut === "vip" && <> <Badge tone="warning" plain>VIP</Badge></>}</> },
          { key: "a", header: "Abonnements", render: (u) => u.actifs ? <Badge tone="success">{u.actifs} actif(s)</Badge> : <Badge tone="neutral">Aucun</Badge> },
          { key: "d", header: "Dépensé", render: (u) => <><div className="db-cell-main">{fcfa(u.depense)}</div><div className="db-cell-sub">{u.cmds.length} commande(s)</div></> },
          { key: "i", header: "Inscription", render: (u) => dateFr(u.createdAt) },
          { key: "x", header: "", align: "right", render: (u) => <div className="db-actions">{validPhone(u.telephone) && <IconAction title="WhatsApp" onClick={() => wa(u)}><FaWhatsapp /></IconAction>}<IconAction title="Fiche client" onClick={() => setDetail(u)}><FiEye /></IconAction></div> },
        ]}
      />
      <Modal open={!!detail} onClose={() => setDetail(null)} size="lg" title="Fiche client">
        {detail && (
          <>
            <div className="db-kv">
              <div><small>Nom</small><span>{detail.nom}</span></div>
              <div><small>Email</small><span>{detail.email}</span></div>
              <div><small>Téléphone</small><span>{detail.telephone}</span></div>
              <div><small>Points / statut</small><span>{Number(detail.points || 0).toFixed(2)} · {detail.statut || "normal"}</span></div>
              <div><small>Total dépensé</small><span>{fcfa(detail.depense)}</span></div>
              <div><small>Inscrit le</small><span>{dateFr(detail.createdAt)}</span></div>
            </div>
            <div className="db-divider" />
            <h4 style={{ fontSize: ".95rem", fontWeight: 800 }}>Abonnements ({detail.abos.length})</h4>
            {detail.abos.length === 0 ? <p style={{ color: "var(--tc-muted)", fontSize: ".86rem" }}>Aucun abonnement.</p> : (
              <ul className="db-list" style={{ border: "1px solid var(--tc-line)", borderRadius: 12, marginBottom: 16 }}>
                {detail.abos.map((a: any) => (
                  <li key={a.id}><div className="db-list__main"><b>{planOf(a)?.nom || "Formule"}</b><small>{dateFr(a.dateDebut)} → {dateFr(a.dateFin)}</small></div>
                    <Badge tone={isAboActive(a) ? "success" : "neutral"}>{isAboActive(a) ? "Actif" : "Terminé"}</Badge></li>
                ))}
              </ul>
            )}
            <h4 style={{ fontSize: ".95rem", fontWeight: 800 }}>Commandes ({detail.cmds.length})</h4>
            {detail.cmds.length === 0 ? <p style={{ color: "var(--tc-muted)", fontSize: ".86rem" }}>Aucune commande.</p> : (
              <ul className="db-list" style={{ border: "1px solid var(--tc-line)", borderRadius: 12 }}>
                {detail.cmds.map((c: any) => (
                  <li key={c.id}><div className="db-list__main"><b>{c.numero}</b><small>{dateFr(c.createdAt, true)}</small></div>
                    <span className="db-list__end">{fcfa(c.montantFinal)}</span><OrderStatusBadge statut={c.statut} /></li>
                ))}
              </ul>
            )}
          </>
        )}
      </Modal>
    </>
  );
}

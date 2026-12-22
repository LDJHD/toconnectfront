"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FiRefreshCw, FiEye, FiPhone, FiMapPin, FiFileText, FiDownload } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { PageHeader, DataTable, Btn, OrderStatusBadge, Segmented, Modal, IconAction, UserCell, Badge } from "@/components/dashboard/ui";
import { fcfa, dateFr, ORDER_STATUS, apiError } from "@/lib/format";
import { commandesService } from "@/lib/services/commandes";
import { showErrorToast, showSuccessToast } from "@/components/toast-popup/Toastify";
import { useAdminList } from "../data";

export default function AdminCommandes() {
  const params = useSearchParams();
  const { rows, loading, refresh } = useAdminList("/commandes");
  const [statut, setStatut] = useState<string>(params.get("statut") || "all");
  const [selected, setSelected] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (params.get("statut")) setStatut(params.get("statut")!); }, [params]);

  const filtered = useMemo(() => (statut === "all" ? rows : rows.filter((r) => r.statut === statut)), [rows, statut]);

  const changeStatut = async (c: any, s: string) => {
    setSaving(true);
    try {
      const res = await commandesService.updateStatut(c.id, s);
      showSuccessToast(`Commande ${c.numero} : ${ORDER_STATUS[s]?.label}`);
      setSelected((prev: any) => (prev && prev.id === c.id ? { ...prev, ...res.data, statut: s } : prev));
      refresh();
    } catch (e) {
      showErrorToast(apiError(e, "Impossible de modifier le statut"));
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    const head = ["Numero", "Date", "Client", "Email", "Telephone", "Adresse", "Sous-total", "Reduction %", "Remise", "Total", "Statut"];
    const lines = filtered.map((c) => [c.numero, dateFr(c.createdAt, true), c.utilisateurNom, c.utilisateurEmail, c.utilisateurTelephone, c.adresseLivraison || "",
      c.montantTotal, c.reductionPourcentage, c.reductionMontant, c.montantFinal, ORDER_STATUS[c.statut]?.label || c.statut]);
    const csv = [head, ...lines].map((l) => l.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `commandes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const waClient = (c: any) => {
    const tel = String(c.utilisateurTelephone || "").replace(/\D/g, "");
    const msg = `Bonjour ${c.utilisateurNom}, concernant votre commande ${c.numero} sur To Connect (${fcfa(c.montantFinal)}) : `;
    window.open(`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <>
      <PageHeader
        title="Commandes"
        subtitle="Suivez et traitez les commandes de la boutique"
        actions={<>
          <Btn variant="ghost" onClick={exportCsv} disabled={!filtered.length}><FiDownload /> Exporter CSV</Btn>
          <Btn variant="ghost" onClick={refresh} loading={loading}><FiRefreshCw /> Actualiser</Btn>
        </>}
      />
      <DataTable
        rows={filtered}
        loading={loading}
        onRowClick={setSelected}
        initialQuery={params.get("q") || ""}
        searchPlaceholder="N° commande, client, téléphone…"
        searchKeys={[(r) => r.numero, (r) => r.utilisateurNom, (r) => r.utilisateurEmail, (r) => r.utilisateurTelephone]}
        toolbar={
          <Segmented
            value={statut}
            onChange={setStatut}
            options={[
              { value: "all", label: "Toutes", count: rows.length },
              ...Object.entries(ORDER_STATUS).map(([k, v]) => ({ value: k, label: v.label, count: rows.filter((r) => r.statut === k).length })),
            ]}
          />
        }
        columns={[
          { key: "n", header: "Commande", render: (c) => <><div className="db-cell-main">{c.numero}</div><div className="db-cell-sub">{dateFr(c.createdAt, true)}</div></> },
          { key: "c", header: "Client", render: (c) => <UserCell name={c.utilisateurNom} sub={c.utilisateurTelephone} /> },
          { key: "i", header: "Articles", render: (c) => `${(c.items || []).reduce((s: number, i: any) => s + Number(i.quantite || 0), 0)} art.` },
          { key: "m", header: "Total", render: (c) => <><div className="db-cell-main">{fcfa(c.montantFinal)}</div>{Number(c.reductionPourcentage) > 0 && <div className="db-cell-sub">-{c.reductionPourcentage}% fidélité</div>}</> },
          { key: "s", header: "Statut", render: (c) => <OrderStatusBadge statut={c.statut} /> },
          {
            key: "a", header: "", align: "right", render: (c) => (
              <div className="db-actions">
                <IconAction title="WhatsApp client" onClick={() => waClient(c)}><FaWhatsapp /></IconAction>
                <IconAction title="Détails" onClick={() => setSelected(c)}><FiEye /></IconAction>
              </div>
            ),
          },
        ]}
      />

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `Commande ${selected.numero}` : ""} size="lg"
        footer={selected && <>
          <Btn variant="ghost" onClick={() => waClient(selected)}><FaWhatsapp /> Contacter</Btn>
          <select className="db-select-sm" value={selected.statut} disabled={saving} onChange={(e) => changeStatut(selected, e.target.value)} aria-label="Changer le statut">
            {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </>}
      >
        {selected && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, gap: 10, flexWrap: "wrap" }}>
              <OrderStatusBadge statut={selected.statut} />
              <span style={{ fontSize: ".84rem", color: "var(--tc-muted)" }}>Passée le {dateFr(selected.createdAt, true)}</span>
            </div>
            <div className="db-kv">
              <div><small>Client</small><span>{selected.utilisateurNom}</span></div>
              <div><small>Email</small><span>{selected.utilisateurEmail}</span></div>
              <div><small><FiPhone /> Téléphone</small><span>{selected.utilisateurTelephone}</span></div>
              <div><small><FiMapPin /> Livraison</small><span>{selected.adresseLivraison || "—"}</span></div>
              {selected.notes && <div style={{ gridColumn: "1 / -1" }}><small><FiFileText /> Notes</small><span>{selected.notes}</span></div>}
            </div>
            <div className="db-divider" />
            <div className="db-card" style={{ overflow: "hidden" }}>
              <table className="db-table">
                <thead><tr><th>Article</th><th style={{ textAlign: "center" }}>Qté</th><th style={{ textAlign: "right" }}>P.U.</th><th style={{ textAlign: "right" }}>Total</th></tr></thead>
                <tbody>
                  {(selected.items || []).map((it: any) => (
                    <tr key={it.id}>
                      <td className="db-cell-main" style={{ whiteSpace: "normal" }}>{it.nomArticle}{it.packId && <> <Badge tone="primary" plain>Pack</Badge></>}</td>
                      <td style={{ textAlign: "center" }}>{it.quantite}</td>
                      <td style={{ textAlign: "right" }}>{fcfa(it.prixUnitaire)}</td>
                      <td style={{ textAlign: "right" }} className="db-cell-main">{fcfa(Number(it.prixUnitaire) * Number(it.quantite))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ maxWidth: 340, marginLeft: "auto", marginTop: 16 }}>
              <div className="db-sum-row"><span>Sous-total</span><b>{fcfa(selected.montantTotal)}</b></div>
              {Number(selected.reductionPourcentage) > 0 && (
                <div className="db-sum-row" style={{ color: "var(--tc-primary-700)" }}><span>Fidélité ({selected.reductionPourcentage}%)</span><b>-{fcfa(selected.reductionMontant)}</b></div>
              )}
              <div className="db-sum-row db-sum-row--total"><span>Total</span><span>{fcfa(selected.montantFinal)}</span></div>
              <div style={{ fontSize: ".76rem", color: "var(--tc-muted)", marginTop: 8 }}>
                Points au moment de la commande : {Number(selected.pointsSnapshot || 0).toFixed(2)} · statut client : {selected.statutClientSnapshot || "normal"}
                {Number(selected.reductionPourcentage) > 0 && <> · utilisations restantes : {selected.reductionUsesRestants}/5</>}
              </div>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}

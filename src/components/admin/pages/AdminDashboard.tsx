"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FiDollarSign, FiShoppingBag, FiPlayCircle, FiUsers, FiAlertTriangle, FiRefreshCw, FiArrowRight, FiClock } from "react-icons/fi";
import { PageHeader, StatCard, Card, Btn, Empty, OrderStatusBadge, Segmented, Badge, UserCell } from "@/components/dashboard/ui";
import { BarChart, HBars } from "@/components/dashboard/charts";
import { fcfa, dateFr, daysUntil, ORDER_STATUS } from "@/lib/format";
import { useAdminList, isAboActive, planOf } from "../data";

const STATUS_COLORS: Record<string, string> = {
  en_attente: "#d97706", confirmee: "#2563eb", en_preparation: "#267a58", livree: "#16a34a", annulee: "#dc2626",
};

export default function AdminDashboardPage() {
  const cmd = useAdminList("/commandes");
  const abo = useAdminList("/abonnements");
  const users = useAdminList("/utilisateurs");
  const arts = useAdminList("/articles/admin");
  const [range, setRange] = useState<"7" | "30" | "90">("30");

  const refresh = () => { cmd.refresh(); abo.refresh(); users.refresh(); arts.refresh(); };

  const stats = useMemo(() => {
    const valid = cmd.rows.filter((c) => c.statut !== "annulee");
    const ca = valid.reduce((s, c) => s + Number(c.montantFinal ?? c.montantTotal ?? 0), 0);
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const caMonth = valid.filter((c) => new Date(c.createdAt) >= monthStart).reduce((s, c) => s + Number(c.montantFinal ?? 0), 0);
    const actifs = abo.rows.filter(isAboActive);
    const expiring = actifs
      .map((a) => ({ ...a, left: daysUntil(a.dateFin) }))
      .filter((a) => a.left !== null && a.left <= 7)
      .sort((a, b) => (a.left ?? 0) - (b.left ?? 0));
    const lowStock = arts.rows.filter((a) => a.actif !== false && Number(a.stock) <= 3);
    const pending = cmd.rows.filter((c) => c.statut === "en_attente");
    return { ca, caMonth, actifs, expiring, lowStock, pending, avg: valid.length ? ca / valid.length : 0 };
  }, [cmd.rows, abo.rows, arts.rows]);

  const series = useMemo(() => {
    const days = Number(range);
    const out: { label: string; value: number; sub: string }[] = [];
    const map = new Map<string, number>();
    cmd.rows.filter((c) => c.statut !== "annulee").forEach((c) => {
      const k = new Date(c.createdAt).toISOString().slice(0, 10);
      map.set(k, (map.get(k) || 0) + Number(c.montantFinal ?? 0));
    });
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.toISOString().slice(0, 10);
      out.push({
        label: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
        sub: d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }),
        value: map.get(k) || 0,
      });
    }
    return out;
  }, [cmd.rows, range]);

  const periodTotal = series.reduce((s, d) => s + d.value, 0);

  const statusItems = Object.entries(ORDER_STATUS).map(([k, v]) => ({
    label: v.label, value: cmd.rows.filter((c) => c.statut === k).length, color: STATUS_COLORS[k],
  }));

  const platformItems = useMemo(() => {
    const m = new Map<string, number>();
    stats.actifs.forEach((a) => { const p = planOf(a)?.plateforme || "Autre"; m.set(p, (m.get(p) || 0) + 1); });
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }));
  }, [stats.actifs]);

  const loading = cmd.loading || abo.loading;

  return (
    <>
      <PageHeader
        title="Vue d'ensemble"
        subtitle={`Activité de la boutique et des abonnements — ${new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}`}
        actions={<Btn variant="ghost" onClick={refresh} loading={loading}><FiRefreshCw /> Actualiser</Btn>}
      />

      <div className="db-grid db-grid--stats" style={{ marginBottom: 20 }}>
        <StatCard hero label="Chiffre d'affaires" value={fcfa(stats.ca)} icon={<FiDollarSign />} foot={<>Ce mois : <b>{fcfa(stats.caMonth)}</b></>} />
        <StatCard label="Commandes" value={cmd.rows.length} icon={<FiShoppingBag />} tone={stats.pending.length ? "warning" : undefined}
          foot={<><b>{stats.pending.length}</b> en attente · panier moyen {fcfa(stats.avg)}</>} />
        <StatCard label="Abonnements actifs" value={stats.actifs.length} icon={<FiPlayCircle />} tone="info"
          foot={<><b>{stats.expiring.length}</b> expirent sous 7 jours</>} />
        <StatCard label="Clients" value={users.rows.length} icon={<FiUsers />}
          foot={<><b>{arts.rows.length}</b> articles en catalogue</>} />
      </div>

      <div className="db-grid db-grid--main" style={{ marginBottom: 20 }}>
        <Card
          title="Ventes boutique"
          subtitle={`${fcfa(periodTotal)} sur les ${range} derniers jours (hors commandes annulées)`}
          actions={<Segmented value={range} onChange={setRange} options={[{ value: "7", label: "7 j" }, { value: "30", label: "30 j" }, { value: "90", label: "90 j" }]} />}
        >
          <BarChart data={series} format={fcfa} />
        </Card>
        <Card title="Statut des commandes" subtitle={`${cmd.rows.length} commandes au total`}>
          {cmd.rows.length ? <HBars items={statusItems} /> : <Empty title="Aucune commande" />}
        </Card>
      </div>

      <div className="db-grid db-grid--main" style={{ marginBottom: 20 }}>
        <Card title="Dernières commandes" actions={<Link href="/admin/commandes" className="db-btn db-btn--ghost db-btn--sm">Tout voir <FiArrowRight /></Link>} noBody>
          {cmd.rows.length === 0 ? <Empty title="Aucune commande pour le moment" /> : (
            <div className="db-table-wrap">
              <table className="db-table">
                <thead><tr><th>Commande</th><th>Client</th><th>Montant</th><th>Statut</th></tr></thead>
                <tbody>
                  {cmd.rows.slice(0, 6).map((c) => (
                    <tr key={c.id}>
                      <td><div className="db-cell-main">{c.numero}</div><div className="db-cell-sub">{dateFr(c.createdAt, true)}</div></td>
                      <td><UserCell name={c.utilisateurNom} sub={c.utilisateurTelephone} /></td>
                      <td className="db-cell-main">{fcfa(c.montantFinal)}</td>
                      <td><OrderStatusBadge statut={c.statut} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Abonnements actifs par plateforme" subtitle={`${stats.actifs.length} abonnements en cours`}>
          {platformItems.length ? <HBars items={platformItems} /> : <Empty title="Aucun abonnement actif" />}
        </Card>
      </div>

      <div className="db-grid db-grid--2">
        <Card title={<span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><FiClock /> Expirent bientôt</span>} subtitle="Abonnements actifs se terminant dans 7 jours" noBody
          actions={<Link href="/admin/abonnements" className="db-btn db-btn--ghost db-btn--sm">Gérer</Link>}>
          {stats.expiring.length === 0 ? <Empty title="Rien à signaler" text="Aucun abonnement n'expire cette semaine." /> : (
            <ul className="db-list">
              {stats.expiring.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <span className="db-list__ico"><FiPlayCircle /></span>
                  <div className="db-list__main">
                    <b>{a.utilisateur?.nom && a.utilisateur.nom !== "Non défini" ? a.utilisateur.nom : a.utilisateur?.email || "Client"}</b>
                    <small>{planOf(a)?.nom || "Formule"} · fin le {dateFr(a.dateFin)}</small>
                  </div>
                  <Badge tone={(a.left ?? 0) <= 2 ? "danger" : "warning"}>{a.left! <= 0 ? "Aujourd'hui" : `${a.left} j`}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={<span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><FiAlertTriangle /> Stock faible</span>} subtitle="Articles actifs avec 3 unités ou moins" noBody
          actions={<Link href="/admin/articles" className="db-btn db-btn--ghost db-btn--sm">Gérer</Link>}>
          {stats.lowStock.length === 0 ? <Empty title="Stock OK" text="Aucun article en rupture imminente." /> : (
            <ul className="db-list">
              {stats.lowStock.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <span className="db-list__ico" style={{ background: "#fff4e0", color: "#b45309" }}><FiAlertTriangle /></span>
                  <div className="db-list__main"><b>{a.nom}</b><small>{a.category?.nom || "—"} · {fcfa(a.prixPromo || a.prix)}</small></div>
                  <Badge tone={Number(a.stock) <= 0 ? "danger" : "warning"}>{Number(a.stock) <= 0 ? "Rupture" : `${a.stock} restant(s)`}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

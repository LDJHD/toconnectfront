"use client";

import { useState } from "react";
import Link from "next/link";
import { FiCheck, FiCheckCircle, FiBell, FiRefreshCw } from "react-icons/fi";
import { PageHeader, Card, Btn, Empty, Loading, Segmented, Badge } from "@/components/dashboard/ui";
import { dateFr, apiError } from "@/lib/format";
import { notificationsService } from "@/lib/services/notifications";
import { showErrorToast } from "@/components/toast-popup/Toastify";
import { useAdminNotifications } from "../data";

export default function AdminNotifications() {
  const { rows, unread, loading, refresh } = useAdminNotifications();
  const [seg, setSeg] = useState<"all" | "unread">("unread");
  const list = seg === "unread" ? rows.filter((n) => !n.lue) : rows;

  const markAll = async () => { try { await notificationsService.adminMarquerToutesLues(); refresh(); } catch (e) { showErrorToast(apiError(e)); } };
  const markOne = async (id: number) => { try { await notificationsService.adminMarquerLue(id); refresh(); } catch (e) { showErrorToast(apiError(e)); } };

  return (
    <>
      <PageHeader title="Notifications" subtitle={`${unread} non lue(s)`} actions={<>
        <Btn variant="ghost" onClick={refresh}><FiRefreshCw /> Actualiser</Btn>
        <Btn variant="dark" onClick={markAll} disabled={!unread}><FiCheckCircle /> Tout marquer comme lu</Btn>
      </>} />
      <Card noBody title={<Segmented value={seg} onChange={setSeg} options={[{ value: "unread", label: "Non lues", count: unread }, { value: "all", label: "Toutes", count: rows.length }]} />}>
        {loading ? <Loading /> : list.length === 0 ? <Empty icon={<FiBell />} title="Aucune notification" text={seg === "unread" ? "Vous êtes à jour." : undefined} /> : (
          <ul className="db-list">
            {list.map((n) => (
              <li key={n.id} style={{ background: n.lue ? undefined : "#f7fbf9", alignItems: "flex-start" }}>
                <span className="db-list__ico"><FiBell /></span>
                <div className="db-list__main">
                  <b style={{ whiteSpace: "normal" }}>{n.titre || n.type} {!n.lue && <Badge tone="primary">Nouveau</Badge>}</b>
                  <div style={{ fontSize: ".86rem", color: "var(--tc-ink-2)", margin: "4px 0", whiteSpace: "pre-line" }}>{n.message}</div>
                  <small>{dateFr(n.createdAt, true)}</small>
                  {n.lien && <> · <Link href={n.lien} className="tc-textlink" style={{ fontSize: ".78rem" }}>Ouvrir</Link></>}
                </div>
                {!n.lue && <button className="db-icon-action" title="Marquer comme lu" onClick={() => markOne(n.id)}><FiCheck /></button>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

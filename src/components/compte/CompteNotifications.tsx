"use client";

import Link from "next/link";
import { useState } from "react";
import { FiBell, FiCheck, FiCheckCircle } from "react-icons/fi";
import { PageHeader, Card, Btn, Empty, Loading, Segmented, Badge } from "@/components/dashboard/ui";
import { dateFr, apiError } from "@/lib/format";
import { notificationsService } from "@/lib/services/notifications";
import { showErrorToast } from "@/components/toast-popup/Toastify";
import { useCompte } from "./CompteShell";

export default function CompteNotifications() {
  const { notifications, unread, loading, refreshNotifications } = useCompte();
  const [seg, setSeg] = useState<"all" | "unread">("all");
  const list = seg === "unread" ? notifications.filter((n) => !n.lue) : notifications;

  const markAll = async () => { try { await notificationsService.marquerToutesLues(); refreshNotifications(); } catch (e) { showErrorToast(apiError(e)); } };
  const markOne = async (id: number) => { try { await notificationsService.marquerLue(id); refreshNotifications(); } catch (e) { showErrorToast(apiError(e)); } };

  return (
    <>
      <PageHeader title="Notifications" subtitle="Rappels d'expiration, confirmations et informations" actions={<Btn variant="dark" onClick={markAll} disabled={!unread}><FiCheckCircle /> Tout marquer comme lu</Btn>} />
      <Card noBody title={<Segmented value={seg} onChange={setSeg} options={[{ value: "all", label: "Toutes", count: notifications.length }, { value: "unread", label: "Non lues", count: unread }]} />}>
        {loading.notifications ? <Loading /> : list.length === 0 ? <Empty icon={<FiBell />} title="Aucune notification" text="Vous êtes à jour." /> : (
          <ul className="db-list">
            {list.map((n) => (
              <li key={n.id} style={{ background: n.lue ? undefined : "#f7fbf9", alignItems: "flex-start" }}>
                <span className="db-list__ico"><FiBell /></span>
                <div className="db-list__main">
                  <b style={{ whiteSpace: "normal" }}>{n.titre || "Notification"} {!n.lue && <Badge tone="primary">Nouveau</Badge>}</b>
                  <div style={{ fontSize: ".86rem", color: "var(--tc-ink-2)", margin: "4px 0", whiteSpace: "pre-line" }}>{n.message}</div>
                  <small>{dateFr(n.createdAt, true)}</small>
                  {n.lien && <> · <Link href={n.lien} className="tc-textlink" style={{ fontSize: ".78rem" }} onClick={() => !n.lue && markOne(n.id)}>Voir</Link></>}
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

"use client";

import { useState } from "react";
import { FiGift, FiCheck, FiPercent, FiTrendingUp, FiInfo } from "react-icons/fi";
import { PageHeader, Card, Btn, Alert, StatCard } from "@/components/dashboard/ui";
import { Ring } from "@/components/dashboard/charts";
import { authService } from "@/lib/services/auth";
import { apiError } from "@/lib/format";
import { showSuccessToast } from "@/components/toast-popup/Toastify";
import { useCompte } from "./CompteShell";

export default function CompteFidelite() {
  const { me, loyalty, refreshMe } = useCompte();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const points = Number(loyalty?.points ?? me?.points ?? 0);
  const entier = Math.floor(points);
  const vip = loyalty?.statut === "vip" || me?.statut === "vip";
  const reduction = loyalty?.canApplyReduction ? loyalty.reductionPourcentage : 0;
  const nextLevel = Math.max(2, entier + 1);
  const toNext = Math.max(0, nextLevel - points);
  const codesToNext = Math.ceil(Number((toNext / 0.05).toFixed(4)));

  const redeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    if (!me?.id) { setError("Session invalide, reconnectez-vous."); return; }
    setBusy(true); setError(""); setOk("");
    try {
      const res = await authService.redeemPromoCode(code.trim(), Number(me.id));
      const pts = Number(res.data?.points ?? points);
      setOk(`Code validé ! Vous avez maintenant ${pts.toFixed(2)} points.`);
      showSuccessToast("+0,05 point ajouté");
      setCode("");
      refreshMe();
    } catch (err) {
      setError(apiError(err, "Code invalide ou déjà utilisé."));
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Fidélité & codes" subtitle="Saisissez vos codes pour cumuler des points et débloquer des réductions" />

      <div className="db-grid db-grid--3" style={{ marginBottom: 20 }}>
        <StatCard hero label="Mes points" value={points.toFixed(2)} icon={<FiGift />} foot={<>Partie entière : <b>{entier}</b></>} />
        <StatCard label="Réduction active" value={vip ? "VIP" : reduction ? `${reduction} %` : "—"} icon={<FiPercent />}
          foot={vip ? "Statut VIP" : reduction ? <><b>{loyalty.remainingUses}</b> / 5 utilisations restantes à {reduction} %</> : entier >= 2 ? `Les 5 utilisations à ${entier} % sont épuisées` : "Disponible dès 2 points"} />
        <StatCard label="Prochain palier" value={vip ? "—" : `${nextLevel} %`} icon={<FiTrendingUp />} tone="info"
          foot={vip ? "Niveau maximal atteint" : <>Encore <b>{toNext.toFixed(2)}</b> pt, soit {codesToNext} code(s)</>} />
      </div>

      <div className="db-grid db-grid--main">
        <Card title="Saisir mon code" subtitle="Chaque code valide ajoute 0,05 point. Un code ne peut être utilisé qu'une seule fois.">
          {error && <Alert type="error">{error}</Alert>}
          {ok && <Alert type="success">{ok}</Alert>}
          <form onSubmit={redeem} className="db-code-gen">
            <input className="tc-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Ex : TC-1234-ABCDEF" aria-label="Code fidélité" />
            <Btn type="submit" loading={busy} disabled={!code.trim()}><FiCheck /> Valider le code</Btn>
          </form>
          <div className="db-divider" />
          <div className="db-level">
            <Ring value={vip ? 1 : points - entier} max={1} label={`${entier} %`} sub={vip ? "VIP" : "niveau actuel"} />
            <div style={{ fontSize: ".88rem", color: "var(--tc-ink-2)" }}>
              <b style={{ display: "block", color: "var(--tc-ink)", fontSize: "1rem", marginBottom: 4 }}>Progression vers {nextLevel} %</b>
              L'anneau montre votre avancée dans le point en cours ({(points - entier).toFixed(2)} / 1).
              Votre réduction s'applique automatiquement au moment de la commande, avec le même email que votre compte.
            </div>
          </div>
        </Card>
        <Card title={<span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><FiInfo /> Comment ça marche ?</span>}>
          <ol style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 10, fontSize: ".86rem", color: "var(--tc-ink-2)" }}>
            <li>Chaque code saisi vous rapporte <b>0,05 point</b>.</li>
            <li>1 point = 1 % de réduction. Seule la <b>partie entière</b> compte (ex. 2,80 points = 2 %).</li>
            <li>La réduction démarre à <b>2 %</b> et s'applique sur le total de votre panier.</li>
            <li>Chaque palier (2 %, 3 %, 4 %…) peut être utilisé <b>5 fois</b>. Passez au palier suivant pour en profiter à nouveau.</li>
          </ol>
        </Card>
      </div>
    </>
  );
}

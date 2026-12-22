"use client";

import "@/styles/dashboard.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FiLock, FiMail, FiArrowLeft, FiShield, FiBarChart2, FiPackage } from "react-icons/fi";
import { adminService } from "@/lib/services/admin";
import { apiError } from "@/lib/format";
import { getAdminSession } from "@/lib/session";
import { BRAND } from "@/lib/brand";
import { Alert } from "@/components/dashboard/ui";

type View = "login" | "forgot" | "code" | "newpass";

export default function AdminLoginPage() {
  const router = useRouter();
  const [view, setView] = useState<View>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => { if (getAdminSession()) router.replace("/admin/dashboard"); }, [router]);

  const go = (v: View) => { setError(""); setSuccess(""); setView(v); };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return setError("Veuillez remplir tous les champs.");
    setLoading(true); setError("");
    try {
      const { data } = await adminService.login({ email, password });
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_data", JSON.stringify(data.admin));
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(apiError(err, "Identifiants invalides."));
    } finally { setLoading(false); }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return setError("Veuillez entrer votre email.");
    setLoading(true); setError("");
    try {
      await adminService.forgotPassword(forgotEmail);
      setView("code"); setSuccess("Un code à 6 chiffres vous a été envoyé par email.");
    } catch (err) { setError(apiError(err, "Erreur lors de l'envoi du code.")); } finally { setLoading(false); }
  };

  const handleCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return setError("Entrez le code à 6 chiffres.");
    go("newpass");
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) return setError("Le mot de passe doit contenir au moins 6 caractères.");
    if (newPassword !== confirmPassword) return setError("Les mots de passe ne correspondent pas.");
    setLoading(true); setError("");
    try {
      await adminService.resetPassword({ email: forgotEmail, code, nouveauMotDePasse: newPassword });
      setSuccess("Mot de passe modifié. Vous pouvez vous connecter.");
      setEmail(forgotEmail); setCode(""); setNewPassword(""); setConfirmPassword("");
      setTimeout(() => { setView("login"); }, 1200);
    } catch (err) { setError(apiError(err, "Code invalide ou expiré.")); } finally { setLoading(false); }
  };

  const titles: Record<View, [string, string]> = {
    login: ["Connexion administrateur", "Accédez au tableau de bord To Connect."],
    forgot: ["Mot de passe oublié", "Recevez un code de réinitialisation par email."],
    code: ["Vérification", `Code envoyé à ${forgotEmail}`],
    newpass: ["Nouveau mot de passe", "Choisissez un mot de passe sécurisé."],
  };

  return (
    <div className="db-login">
      <div className="db-login__side">
        <Link href="/"><img src={BRAND.logoWhite} alt={BRAND.name} style={{ height: 30 }} /></Link>
        <div>
          <h2>Pilotez votre activité en un coup d'œil.</h2>
          <p>Commandes, abonnements, catalogue, clients et fidélité : tout est centralisé dans un espace sécurisé.</p>
          <ul className="tc-auth__list">
            <li><FiBarChart2 /> Statistiques de ventes en temps réel</li>
            <li><FiPackage /> Gestion du catalogue et des stocks</li>
            <li><FiShield /> Accès réservé aux administrateurs</li>
          </ul>
        </div>
        <small style={{ color: "#6f8a7d", position: "relative", zIndex: 1 }}>© {new Date().getFullYear()} {BRAND.name}</small>
      </div>

      <div className="db-login__form">
        <div className="db-login__box">
          <img src={BRAND.icon} alt="" style={{ width: 48, height: 48, borderRadius: 12, marginBottom: 22 }} />
          <h1>{titles[view][0]}</h1>
          <p>{titles[view][1]}</p>
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success">{success}</Alert>}

          {view === "login" && (
            <form onSubmit={handleLogin}>
              <div className="tc-field"><label className="tc-label">Email</label><input className="tc-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@toconnect.com" /></div>
              <div className="tc-field"><label className="tc-label">Mot de passe</label><input className="tc-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></div>
              <div style={{ textAlign: "right", marginBottom: 18 }}><button type="button" className="tc-textlink" onClick={() => go("forgot")}>Mot de passe oublié ?</button></div>
              <button className="tc-btn tc-btn--primary tc-btn--block tc-btn--lg" disabled={loading}>{loading ? <span className="spinner-border spinner-border-sm" /> : <FiLock />} Se connecter</button>
            </form>
          )}

          {view === "forgot" && (
            <form onSubmit={handleForgot}>
              <div className="tc-field"><label className="tc-label">Email du compte</label><input className="tc-input" type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="admin@toconnect.com" /></div>
              <button className="tc-btn tc-btn--primary tc-btn--block tc-btn--lg" disabled={loading}>{loading ? <span className="spinner-border spinner-border-sm" /> : <FiMail />} Envoyer le code</button>
            </form>
          )}

          {view === "code" && (
            <form onSubmit={handleCode}>
              <div className="tc-field"><label className="tc-label">Code de vérification</label><input className="tc-input tc-otp" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" /></div>
              <button className="tc-btn tc-btn--primary tc-btn--block tc-btn--lg">Vérifier</button>
            </form>
          )}

          {view === "newpass" && (
            <form onSubmit={handleReset}>
              <div className="tc-field"><label className="tc-label">Nouveau mot de passe</label><input className="tc-input" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="6 caractères minimum" /></div>
              <div className="tc-field"><label className="tc-label">Confirmer</label><input className="tc-input" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></div>
              <button className="tc-btn tc-btn--primary tc-btn--block tc-btn--lg" disabled={loading}>{loading && <span className="spinner-border spinner-border-sm" />} Réinitialiser</button>
            </form>
          )}

          {view !== "login" && (
            <button type="button" className="tc-btn tc-btn--ghost tc-btn--block" style={{ marginTop: 12 }} onClick={() => go(view === "newpass" ? "code" : view === "code" ? "forgot" : "login")}>
              <FiArrowLeft /> Retour
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

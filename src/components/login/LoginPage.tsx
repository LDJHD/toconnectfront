"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { FiMail, FiArrowRight, FiCheckCircle, FiTv, FiShoppingBag, FiGift } from "react-icons/fi";
import { showErrorToast, showSuccessToast } from "../toast-popup/Toastify";
import { login } from "@/store/reducers/registrationSlice";
import { authService } from "@/lib/services/auth";
import { getUserSession, setUserSession } from "@/lib/session";
import { apiError } from "@/lib/format";
import { BRAND } from "@/lib/brand";

// N'accepte que des chemins internes (évite les redirections ouvertes).
const safeRedirect = (r: string | null) => (r && r.startsWith("/") && !r.startsWith("//") ? r : "/compte");

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const router = useRouter();
  const redirect = safeRedirect(useSearchParams().get("redirect"));
  const dispatch = useDispatch();

  useEffect(() => {
    if (getUserSession()) router.replace(redirect);
  }, [router, redirect]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const requestCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(clean)) return showErrorToast("Veuillez entrer une adresse email valide");
    setLoading(true);
    try {
      await authService.requestCode(clean);
      setEmail(clean);
      showSuccessToast("Code envoyé ! Vérifiez votre boîte mail (et les spams).");
      setStep("code");
      setCode("");
      setCountdown(60);
    } catch (err) {
      showErrorToast(apiError(err, "Erreur lors de l'envoi du code"));
    } finally { setLoading(false); }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 4) return showErrorToast("Veuillez entrer le code reçu");
    setLoading(true);
    try {
      const res = await authService.verifyCode(email, code.trim());
      const data = res.data || res;
      if (!data?.token) throw new Error("Réponse invalide");
      const userData = { email, ...data, token: data.token, utilisateur: data.utilisateur || data.user };
      setUserSession(userData);
      dispatch(login(userData));
      showSuccessToast(`Bienvenue sur ${BRAND.name} !`);
      router.replace(redirect);
    } catch (err) {
      showErrorToast(apiError(err, "Code invalide ou expiré"));
    } finally { setLoading(false); }
  };

  return (
    <div className="tc-auth">
      <div className="tc-auth__side">
        <img src={BRAND.logoWhite} alt={BRAND.name} style={{ height: 34, width: "auto", alignSelf: "flex-start", position: "relative", zIndex: 1 }} />
        <h2>Votre espace {BRAND.name}</h2>
        <p>Retrouvez vos abonnements streaming, vos commandes et vos points fidélité au même endroit.</p>
        <ul className="tc-auth__list">
          <li><FiTv /> Identifiants et dates d'expiration de vos abonnements</li>
          <li><FiShoppingBag /> Suivi de vos commandes en temps réel</li>
          <li><FiGift /> Réductions fidélité appliquées automatiquement</li>
          <li><FiCheckCircle /> Sans mot de passe : un code par email suffit</li>
        </ul>
      </div>

      <div className="tc-auth__form">
        <div className="tc-auth__box">
          {step === "email" ? (
            <form onSubmit={requestCode} noValidate>
              <h1>Connexion</h1>
              <p>Entrez votre email : nous vous envoyons un code de connexion à usage unique.</p>
              <div className="tc-field">
                <label className="tc-label" htmlFor="login-email">Adresse email</label>
                <div style={{ position: "relative" }}>
                  <FiMail style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--tc-subtle)" }} />
                  <input id="login-email" type="email" autoComplete="email" autoFocus className="tc-input" style={{ paddingLeft: 40 }}
                    placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="tc-btn tc-btn--primary tc-btn--block tc-btn--lg" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm" /> : <>Recevoir mon code <FiArrowRight /></>}
              </button>
              <p style={{ fontSize: ".82rem", color: "var(--tc-muted)", marginTop: 20, textAlign: "center" }}>
                Pas encore client ? Un compte est créé automatiquement à votre première connexion ou souscription. <Link href="/abonnements" className="tc-textlink">Voir les abonnements</Link>
              </p>
            </form>
          ) : (
            <form onSubmit={verify} noValidate>
              <h1>Vérification</h1>
              <p>Saisissez le code envoyé à votre adresse email.</p>
              <div className="tc-notice">
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}><FiMail /> {email}</span>
                <button type="button" className="tc-textlink" onClick={() => setStep("email")}>Modifier</button>
              </div>
              <div className="tc-field">
                <label className="tc-label" htmlFor="login-code">Code de vérification</label>
                <input id="login-code" className="tc-input tc-otp" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={8}
                  placeholder="••••••" value={code} onChange={(e) => setCode(e.target.value.replace(/\s/g, ""))} />
              </div>
              <button type="submit" className="tc-btn tc-btn--primary tc-btn--block tc-btn--lg" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm" /> : "Se connecter"}
              </button>
              <div style={{ textAlign: "center", marginTop: 18, fontSize: ".86rem", color: "var(--tc-muted)" }}>
                Pas reçu ?{" "}
                <button type="button" className="tc-textlink" disabled={countdown > 0 || loading} onClick={() => requestCode()}>
                  {countdown > 0 ? `Renvoyer dans ${countdown}s` : "Renvoyer le code"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

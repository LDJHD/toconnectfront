"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FiSearch, FiX, FiInbox, FiChevronLeft, FiChevronRight, FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import { ORDER_STATUS } from "@/lib/format";

/* ---------------- Layout pieces ---------------- */

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="db-ph">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="db-ph__actions">{actions}</div>}
    </div>
  );
}

export function Card({ title, subtitle, actions, children, bodyClass = "db-card__body", noBody }: {
  title?: React.ReactNode; subtitle?: string; actions?: React.ReactNode; children: React.ReactNode; bodyClass?: string; noBody?: boolean;
}) {
  return (
    <div className="db-card">
      {(title || actions) && (
        <div className="db-card__head">
          <div>
            {title && <h3>{title}</h3>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {actions}
        </div>
      )}
      {noBody ? children : <div className={bodyClass}>{children}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon, foot, hero, tone }: {
  label: string; value: React.ReactNode; icon: React.ReactNode; foot?: React.ReactNode; hero?: boolean; tone?: "warning" | "info" | "danger";
}) {
  const toneStyle =
    tone === "warning" ? { background: "#fff4e0", color: "#b45309" } :
    tone === "info" ? { background: "#e8effd", color: "#1d4ed8" } :
    tone === "danger" ? { background: "#fdeaea", color: "#b91c1c" } : undefined;
  return (
    <div className={`db-stat ${hero ? "db-stat--hero" : ""}`}>
      <div className="db-stat__top">
        <span className="db-stat__label">{label}</span>
        <span className="db-stat__ico" style={hero ? undefined : toneStyle}>{icon}</span>
      </div>
      <div className="db-stat__value">{value}</div>
      {foot && <div className="db-stat__foot">{foot}</div>}
    </div>
  );
}

export function Btn({ variant = "primary", size, block, loading, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "dark" | "danger"; size?: "sm"; block?: boolean; loading?: boolean;
}) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={`db-btn db-btn--${variant} ${size === "sm" ? "db-btn--sm" : ""} ${block ? "db-btn--block" : ""} ${rest.className || ""}`}
    >
      {loading && <span className="spinner-border spinner-border-sm" role="status" />}
      {children}
    </button>
  );
}

export function IconAction({ title, onClick, children, tone }: { title: string; onClick: () => void; children: React.ReactNode; tone?: "danger" | "warn" }) {
  return (
    <button type="button" title={title} aria-label={title} onClick={(e) => { e.stopPropagation(); onClick(); }} className={`db-icon-action ${tone ? `db-icon-action--${tone}` : ""}`}>
      {children}
    </button>
  );
}

/* ---------------- Badges ---------------- */

export function Badge({ tone = "neutral", children, plain }: { tone?: string; children: React.ReactNode; plain?: boolean }) {
  return <span className={`tc-badge tc-badge--${tone} ${plain ? "tc-badge--plain" : ""}`}>{children}</span>;
}

export function OrderStatusBadge({ statut }: { statut: string }) {
  const s = ORDER_STATUS[statut] || { label: statut || "—", tone: "neutral" };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

/* ---------------- Feedback ---------------- */

export function Alert({ type, children }: { type: "error" | "success" | "info"; children: React.ReactNode }) {
  return (
    <div className={`db-alert db-alert--${type}`}>
      {type === "error" ? <FiAlertCircle style={{ marginTop: 2, flexShrink: 0 }} /> : <FiCheckCircle style={{ marginTop: 2, flexShrink: 0 }} />}
      <div>{children}</div>
    </div>
  );
}

export function Empty({ title, text, icon, action }: { title: string; text?: string; icon?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="db-empty">
      <div className="db-empty__ico">{icon || <FiInbox />}</div>
      <b>{title}</b>
      {text && <div style={{ fontSize: ".86rem" }}>{text}</div>}
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}

export function Loading({ label = "Chargement…" }: { label?: string }) {
  return (
    <div className="db-empty">
      <span className="spinner-border" role="status" style={{ color: "var(--tc-primary)" }} />
      <div style={{ marginTop: 12, fontSize: ".86rem" }}>{label}</div>
    </div>
  );
}

/* ---------------- Modal ---------------- */

export function Modal({ open, onClose, title, children, footer, size }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; size?: "sm" | "lg";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="db-modal-bg" onMouseDown={onClose}>
      <div className={`db-modal ${size ? `db-modal--${size}` : ""}`} onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="db-modal__head">
          <h3>{title}</h3>
          <button className="tc-close" onClick={onClose} aria-label="Fermer"><FiX /></button>
        </div>
        <div className="db-modal__body">{children}</div>
        {footer && <div className="db-modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

/** Boîte de confirmation : const confirm = useConfirm(); if (await confirm({...})) ... */
export function useConfirm() {
  const [state, setState] = useState<null | { title: string; text?: string; danger?: boolean; confirmLabel?: string; resolve: (v: boolean) => void }>(null);
  const confirm = (opts: { title: string; text?: string; danger?: boolean; confirmLabel?: string }) =>
    new Promise<boolean>((resolve) => setState({ ...opts, resolve }));
  const close = (v: boolean) => { state?.resolve(v); setState(null); };
  const dialog = (
    <Modal
      open={!!state}
      onClose={() => close(false)}
      title={state?.title || ""}
      size="sm"
      footer={
        <>
          <Btn variant="ghost" onClick={() => close(false)}>Annuler</Btn>
          <Btn variant={state?.danger ? "danger" : "primary"} onClick={() => close(true)}>{state?.confirmLabel || "Confirmer"}</Btn>
        </>
      }
    >
      <p style={{ margin: 0, color: "var(--tc-ink-2)", fontSize: ".92rem" }}>{state?.text}</p>
    </Modal>
  );
  return { confirm, dialog };
}

/* ---------------- Form fields ---------------- */

export function Field({ label, children, hint, full }: { label: string; children: React.ReactNode; hint?: string; full?: boolean }) {
  return (
    <div className={`tc-field ${full ? "full" : ""}`}>
      <label className="tc-label">{label}</label>
      {children}
      {hint && <div className="tc-hint">{hint}</div>}
    </div>
  );
}

export function Input({ label, hint, full, onValue, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; full?: boolean; onValue?: (v: string) => void }) {
  return (
    <Field label={label} hint={hint} full={full}>
      <input className="tc-input" {...rest} onChange={(e) => { rest.onChange?.(e); onValue?.(e.target.value); }} />
    </Field>
  );
}

export function Select({ label, options, full, onValue, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string; options: { value: string | number; label: string }[]; full?: boolean; onValue?: (v: string) => void;
}) {
  return (
    <Field label={label} full={full}>
      <select className="tc-select" {...rest} onChange={(e) => { rest.onChange?.(e); onValue?.(e.target.value); }}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function Textarea({ label, full, onValue, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; full?: boolean; onValue?: (v: string) => void }) {
  return (
    <Field label={label} full={full}>
      <textarea className="tc-textarea" {...rest} onChange={(e) => { rest.onChange?.(e); onValue?.(e.target.value); }} />
    </Field>
  );
}

/* ---------------- Data table ---------------- */

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  align?: "right" | "center";
  width?: number | string;
};

export function DataTable<T extends { id?: any }>({
  rows, columns, searchKeys, searchPlaceholder = "Rechercher…", toolbar, pageSize = 12, onRowClick, empty, loading, initialQuery,
}: {
  rows: T[]; columns: Column<T>[]; searchKeys?: ((row: T) => string)[]; searchPlaceholder?: string;
  toolbar?: React.ReactNode; pageSize?: number; onRowClick?: (row: T) => void; empty?: React.ReactNode; loading?: boolean; initialQuery?: string;
}) {
  const [q, setQ] = useState(initialQuery || "");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!q.trim() || !searchKeys?.length) return rows;
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => searchKeys.some((fn) => (fn(r) || "").toString().toLowerCase().includes(needle)));
  }, [rows, q, searchKeys]);

  useEffect(() => { setPage(1); }, [q, rows.length]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="db-card">
      {(searchKeys?.length || toolbar) && (
        <div className="db-toolbar">
          {searchKeys?.length ? (
            <div className="db-search">
              <FiSearch />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} />
            </div>
          ) : null}
          {toolbar}
        </div>
      )}
      {loading ? <Loading /> : filtered.length === 0 ? (
        empty || <Empty title={q ? "Aucun résultat" : "Aucune donnée"} text={q ? "Essayez un autre mot-clé." : undefined} />
      ) : (
        <>
          <div className="db-table-wrap">
            <table className="db-table">
              <thead>
                <tr>{columns.map((c) => <th key={c.key} style={{ textAlign: c.align, width: c.width }}>{c.header}</th>)}</tr>
              </thead>
              <tbody>
                {current.map((row, i) => (
                  <tr key={(row as any).id ?? i} className={onRowClick ? "is-click" : ""} onClick={() => onRowClick?.(row)}>
                    {columns.map((c) => <td key={c.key} style={{ textAlign: c.align }}>{c.render(row)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="db-pager">
            <span>{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} sur {filtered.length}</span>
            {pages > 1 && (
              <div className="db-pager__btns">
                <Btn variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Page précédente"><FiChevronLeft /></Btn>
                <span style={{ alignSelf: "center", fontWeight: 700, color: "var(--tc-ink)" }}>{page} / {pages}</span>
                <Btn variant="ghost" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Page suivante"><FiChevronRight /></Btn>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: NoInfer<T>) => void; options: { value: NoInfer<T>; label: string; count?: number }[] }) {
  return (
    <div className="db-seg">
      {options.map((o) => (
        <button key={o.value} type="button" className={value === o.value ? "is-active" : ""} onClick={() => onChange(o.value)}>
          {o.label}{typeof o.count === "number" && <em>{o.count}</em>}
        </button>
      ))}
    </div>
  );
}

export const initials = (s?: string) =>
  (s || "?").replace(/[^a-zA-ZÀ-ÿ ]/g, " ").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("") || "?";

export function UserCell({ name, sub }: { name?: string; sub?: string }) {
  const display = name && name !== "Non défini" ? name : sub || "Client";
  return (
    <div className="db-cell-user">
      <span className="db-avatar">{initials(display)}</span>
      <div>
        <div className="db-cell-main">{display}</div>
        {sub && sub !== display && <div className="db-cell-sub">{sub}</div>}
      </div>
    </div>
  );
}

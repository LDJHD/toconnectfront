"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FiFilter, FiX, FiSearch, FiPackage } from "react-icons/fi";
import Breadcrumb from "@/components/breadcrumb/Breadcrumb";
import { articlesService } from "@/lib/services/articles";
import { categoriesService } from "@/lib/services/categories";
import { asList, slugify } from "@/lib/format";
import ProductCard, { ProductSkeletons } from "./ProductCard";

const PER_PAGE = 12;
const PRICES = [
  { label: "Moins de 5 000 F", min: 0, max: 5000 },
  { label: "5 000 – 15 000 F", min: 5000, max: 15000 },
  { label: "15 000 – 50 000 F", min: 15000, max: 50000 },
  { label: "Plus de 50 000 F", min: 50000, max: 0 },
];

export default function ShopPage({ initialSearch = "" }: { initialSearch?: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const urlCat = params.get("cat") || "";
  const urlQ = params.get("q") ?? initialSearch;

  const [cats, setCats] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [meta, setMeta] = useState({ total: 0, lastPage: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [tri, setTri] = useState("recent");
  const [price, setPrice] = useState<number | null>(null);
  const [search, setSearch] = useState(urlQ);
  const [open, setOpen] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => { categoriesService.getAll().then((r) => setCats(asList(r))).catch(() => {}); }, []);
  useEffect(() => { setSearch(urlQ); setPage(1); }, [urlQ]);
  useEffect(() => { setPage(1); }, [urlCat, tri, price]);

  const activeCat = useMemo(() => cats.find((c) => slugify(c.nom) === slugify(urlCat) || c.slug === urlCat || (urlCat.length > 3 && slugify(c.nom).startsWith(slugify(urlCat)))), [cats, urlCat]);

  useEffect(() => {
    if (urlCat && !cats.length) return; // attendre les catégories pour résoudre ?cat=
    setLoading(true); setError(false);
    const p: any = { page, limit: PER_PAGE, tri };
    if (activeCat) p.category_id = activeCat.id;
    if (search) p.search = search;
    if (price !== null) { const r = PRICES[price]; if (r.min) p.prix_min = r.min; if (r.max) p.prix_max = r.max; }
    articlesService.getAll(p)
      .then((res) => {
        const list = asList(res);
        const m = res.data?.meta || {};
        setItems(list);
        setMeta({ total: m.total ?? list.length, lastPage: m.lastPage ?? m.last_page ?? 1 });
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [page, tri, price, search, activeCat, urlCat, cats.length, reload]);

  const setCat = (slug: string) => {
    const sp = new URLSearchParams(params.toString());
    if (slug) sp.set("cat", slug); else sp.delete("cat");
    router.push(`/boutique${sp.toString() ? `?${sp}` : ""}`, { scroll: false });
    setOpen(false);
  };

  const title = search ? `Résultats pour « ${search} »` : activeCat?.nom || "Boutique";
  const from = (page - 1) * PER_PAGE + 1;

  return (
    <>
      <Breadcrumb title={title} subtitle={activeCat?.description || "Livraison rapide · Paiement à la commande ou Mobile Money"}
        crumbs={activeCat ? [{ label: "Boutique", href: "/boutique" }, { label: activeCat.nom }] : [{ label: search ? "Recherche" : "Boutique" }]} />
      <div className="tc-container">
        <div className="tc-shop">
          {open && <div className="tc-overlay" onClick={() => setOpen(false)} />}
          <aside className={`tc-filter ${open ? "is-open" : ""}`} aria-label="Filtres">
            <div className="d-lg-none" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <b style={{ fontSize: "1.05rem" }}>Filtres</b>
              <button className="tc-close" onClick={() => setOpen(false)} aria-label="Fermer"><FiX /></button>
            </div>
            <div className="tc-filter__block">
              <h4 className="tc-filter__title">Rechercher</h4>
              <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch((e.currentTarget.elements.namedItem("q") as HTMLInputElement).value.trim()); }} style={{ position: "relative" }}>
                <input name="q" className="tc-input" defaultValue={search} key={search} placeholder="Nom du produit…" style={{ paddingRight: 40 }} />
                <button style={{ position: "absolute", right: 6, top: 6, width: 34, height: 34, border: 0, borderRadius: 8, background: "var(--tc-primary)", color: "#fff" }} aria-label="Rechercher"><FiSearch /></button>
              </form>
            </div>
            <div className="tc-filter__block">
              <h4 className="tc-filter__title">Catégories</h4>
              <button className={`tc-filter__opt ${!activeCat ? "is-active" : ""}`} onClick={() => setCat("")}>Toutes les catégories</button>
              {cats.map((c) => (
                <button key={c.id} className={`tc-filter__opt ${activeCat?.id === c.id ? "is-active" : ""}`} onClick={() => setCat(slugify(c.nom))}>
                  {c.nom}{typeof c.articlesCount === "number" && <small style={{ color: "var(--tc-muted)" }}>{c.articlesCount}</small>}
                </button>
              ))}
            </div>
            <div className="tc-filter__block">
              <h4 className="tc-filter__title">Prix</h4>
              <button className={`tc-filter__opt ${price === null ? "is-active" : ""}`} onClick={() => setPrice(null)}>Tous les prix</button>
              {PRICES.map((p, i) => <button key={p.label} className={`tc-filter__opt ${price === i ? "is-active" : ""}`} onClick={() => setPrice(i)}>{p.label}</button>)}
            </div>
          </aside>

          <div>
            <div className="tc-toolbar">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button className="tc-btn tc-btn--ghost tc-btn--sm tc-filter-toggle" onClick={() => setOpen(true)}><FiFilter /> Filtres</button>
                <span className="tc-toolbar__count">{loading ? "Chargement…" : meta.total ? <><b>{from}–{Math.min(page * PER_PAGE, meta.total)}</b> sur <b>{meta.total}</b> produits</> : "0 produit"}</span>
              </div>
              <select className="tc-select" value={tri} onChange={(e) => setTri(e.target.value)} aria-label="Trier">
                <option value="recent">Nouveautés</option>
                <option value="prix_asc">Prix croissant</option>
                <option value="prix_desc">Prix décroissant</option>
                <option value="nom">Nom (A → Z)</option>
              </select>
            </div>
            {(activeCat || search || price !== null) && (
              <div className="tc-chips">
                {activeCat && <button className="tc-chip" onClick={() => setCat("")}>{activeCat.nom} <FiX /></button>}
                {search && <button className="tc-chip" onClick={() => { setSearch(""); if (params.get("q")) router.push("/boutique"); }}>« {search} » <FiX /></button>}
                {price !== null && <button className="tc-chip" onClick={() => setPrice(null)}>{PRICES[price].label} <FiX /></button>}
              </div>
            )}

            {error ? (
              <div className="tc-empty"><div className="tc-empty__ico"><FiPackage /></div><h3>Impossible de charger les produits</h3><p>Vérifiez votre connexion puis réessayez.</p><button className="tc-btn tc-btn--primary" onClick={() => setReload((n) => n + 1)}>Réessayer</button></div>
            ) : loading ? (
              <div className="tc-products tc-products--3"><ProductSkeletons n={6} /></div>
            ) : items.length === 0 ? (
              <div className="tc-empty"><div className="tc-empty__ico"><FiSearch /></div><h3>Aucun produit trouvé</h3><p>Essayez une autre catégorie ou un autre mot-clé.</p><button className="tc-btn tc-btn--primary" onClick={() => { setPrice(null); setSearch(""); setCat(""); }}>Réinitialiser les filtres</button></div>
            ) : (
              <div className="tc-products tc-products--3">{items.map((a) => <ProductCard key={a.id} a={a} />)}</div>
            )}

            {meta.lastPage > 1 && !loading && (
              <div className="tc-pager">
                <button disabled={page <= 1} onClick={() => { setPage(page - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>‹</button>
                {Array.from({ length: meta.lastPage }).map((_, i) => i + 1).filter((n) => n === 1 || n === meta.lastPage || Math.abs(n - page) <= 1).map((n, i, arr) => (
                  <span key={n} style={{ display: "contents" }}>
                    {i > 0 && n - arr[i - 1] > 1 && <button disabled>…</button>}
                    <button className={n === page ? "is-active" : ""} onClick={() => { setPage(n); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{n}</button>
                  </span>
                ))}
                <button disabled={page >= meta.lastPage} onClick={() => { setPage(page + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>›</button>
              </div>
            )}
            {!loading && items.length > 0 && <p style={{ textAlign: "center", color: "var(--tc-muted)", fontSize: ".82rem", marginTop: 20 }}>Prix affichés en francs CFA (F). {price !== null && `Filtre prix : ${PRICES[price].label}.`}</p>}
          </div>
        </div>
      </div>
    </>
  );
}

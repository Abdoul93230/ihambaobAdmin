/**
 * Fiche vendeur (admin) : badge « Vendeur officiel » à télécharger pour annoncer la boutique
 * sur les pages Ihambaobab, code vendeur, parrain et boutiques parrainées.
 */
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Award, Download, Loader2, Copy, Users } from "lucide-react";

const BackendUrl = process.env.REACT_APP_Backend_Url;

export default function SellerBadgePanel({ sellerId }) {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    if (!sellerId) return;
    let alive = true;
    axios.get(`${BackendUrl}/api/adminSeller/seller-badge/${sellerId}`)
      .then(({ data }) => { if (alive) setInfo(data?.data || null); })
      .catch((e) => { if (alive) setError(e?.response?.data?.message || "Badge indisponible."); });
    return () => { alive = false; };
  }, [sellerId]);

  const download = async (fmt) => {
    setBusy(fmt);
    try {
      const res = await fetch(`${BackendUrl}${info.images[fmt]}?dl=1&src=admin`);
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `badge-${fmt}-${sellerId}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      alert("Téléchargement impossible.");
    } finally {
      setBusy(null);
    }
  };

  const copy = (v) => navigator.clipboard?.writeText(v).catch(() => {});

  if (error) return null;
  if (!info) {
    return <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="w-4 h-4 animate-spin" /> Badge…</div>;
  }

  const r = info.referrals || { validated: 0, pending: 0 };
  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("fr-FR") : "");

  return (
    <div className="rounded-xl border border-gray-200 p-5">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Award className="w-5 h-5 text-[#B17236]" /> Badge vendeur & parrainage
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6">
        <div>
          {info.isLive ? (
            <div className="flex gap-3 items-start">
              <img src={`${BackendUrl}${info.images.square}`} alt="Badge carré" className="w-44 h-44 rounded-lg shadow border" />
              <img src={`${BackendUrl}${info.images.story}`} alt="Badge story" className="h-44 rounded-lg shadow border" />
            </div>
          ) : (
            <div className="w-72 rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
              Le badge sera disponible quand la boutique sera en ligne.
            </div>
          )}
          {info.isLive && (
            <div className="flex gap-2 mt-3">
              {[["square", "Carré"], ["story", "Story"]].map(([k, label]) => (
                <button key={k} onClick={() => download(k)} disabled={!!busy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#30A08B] text-[#30A08B] px-3 py-1.5 text-sm font-medium hover:bg-[#30A08B]/5 disabled:opacity-60">
                  {busy === k ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-gray-600">Code vendeur :</span>
            <button onClick={() => copy(info.code)} className="inline-flex items-center gap-1.5 font-bold tracking-wider text-[#B17236]" title="Copier">
              {info.code} <Copy className="w-3.5 h-3.5" />
            </button>
            {info.isLive && (
              <button onClick={() => copy(info.shareUrl)} className="text-[#30A08B] underline">Copier le lien de la boutique</button>
            )}
          </div>

          <div className="flex gap-8">
            <div><p className="text-2xl font-bold text-[#30A08B]">{r.validated}</p><p className="text-gray-500">parrainée{r.validated > 1 ? "s" : ""} (validée{r.validated > 1 ? "s" : ""})</p></div>
            <div><p className="text-2xl font-bold text-[#B2905F]">{r.pending}</p><p className="text-gray-500">en attente</p></div>
          </div>

          <div>
            <span className="text-gray-600">Parrain : </span>
            {info.referredBy
              ? <a href={`/Admin/SellerDet/${info.referredBy.id}`} className="font-medium text-[#30A08B] hover:underline">{info.referredBy.storeName || info.referredBy.code}</a>
              : <span className="text-gray-400">aucun</span>}
            {info.referredBy?.at && <span className="text-gray-400"> · {fmtDate(info.referredBy.at)}</span>}
          </div>

          {info.referred?.length > 0 && (
            <div>
              <p className="text-gray-600 flex items-center gap-1.5 mb-1"><Users className="w-4 h-4" /> Boutiques parrainées</p>
              <ul className="divide-y rounded-lg border max-h-48 overflow-y-auto">
                {info.referred.map((x) => (
                  <li key={x.id} className="flex items-center justify-between px-3 py-1.5">
                    <a href={`/Admin/SellerDet/${x.id}`} className="text-gray-800 hover:underline truncate">{x.storeName}</a>
                    <span className={`text-xs rounded px-2 py-0.5 ${x.validated ? "bg-[#30A08B]/10 text-[#30A08B]" : "bg-amber-50 text-amber-700"}`}>
                      {x.validated ? "Validée" : "En attente"} · {fmtDate(x.at)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

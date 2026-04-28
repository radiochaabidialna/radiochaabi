import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAction } from "convex/react";
import { api } from "~/../convex/_generated/api";
import { Database, UploadCloud, CheckCircle2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/import-data")({
  component: ImportPage,
});

function ImportPage() {
  const [sql, setSql] = useState("");
  const [table, setTable] = useState("categories");
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const importAction = useAction(api.importer.importSql);

  const handleImport = async () => {
    if (!sql.trim()) return;
    setLoading(true);
    setStatus({ type: 'info', message: "Migration en cours... Patientez svp." });
    try {
      const result = await importAction({ tableName: table, sqlContent: sql });
      setStatus({ type: 'success', message: result.message || "Migration terminée avec succès !" });
      setSql("");
    } catch (e) {
      setStatus({ type: 'error', message: "Erreur critique: " + (e as any).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-40 pb-20 px-12">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center gap-6 mb-16">
          <div className="h-16 w-16 rounded-[24px] bg-amber-500 flex items-center justify-center shadow-2xl shadow-amber-500/20">
             <Database className="h-8 w-8 text-black" />
          </div>
          <div>
            <h1 className="text-5xl font-black tracking-tighter uppercase italic leading-none">Migration SQL</h1>
            <p className="text-neutral-500 font-bold uppercase tracking-widest text-[10px] mt-3">Passerelle de données RadioChaabi</p>
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-3">
           <div className="lg:col-span-1 space-y-8">
              <div className="rounded-[40px] border border-white/5 bg-neutral-900/30 p-10">
                 <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-neutral-600 mb-6">Table de Destination</label>
                 <div className="space-y-3">
                   {[
                     {id: "categories", label: "categories"},
                     {id: "artistes", label: "artistes"},
                     {id: "chansons", label: "chansons"},
                     {id: "emissions", label: "emissions"},
                     {id: "interviews", label: "interviews"},
                     {id: "dedicaces", label: "dedicaces"},
                     {id: "bouqalla", label: "bouqalla"},
                     {id: "commentaires", label: "commentaires"},
                     {id: "contacts", label: "contacts"},
                     {id: "emission_invites", label: "emission_invites"},
                     {id: "emission_comments", label: "emission_comments"},
                     {id: "emission_ratings", label: "emission_ratings"},
                     {id: "emission_views", label: "emission_views"},
                     {id: "emission_likes", label: "emission_likes"},
                     {id: "users", label: "users"},
                   ].map(t => (
                     <button 
                       key={t.id}
                       onClick={() => setTable(t.id)}
                       className={`w-full text-left px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                         table === t.id ? 'bg-amber-500 text-black shadow-xl shadow-amber-500/10' : 'bg-white/5 text-neutral-500 hover:bg-white/10 hover:text-white'
                       }`}
                     >
                       {t.label}
                     </button>
                   ))}
                 </div>
              </div>

              <div className="rounded-[40px] border border-white/5 bg-amber-500/5 p-10">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-4 italic">Instructions</h4>
                 <p className="text-sm text-neutral-400 leading-relaxed font-medium">
                    Collez le contenu d'un export SQL (INSERT INTO). Le système nettoiera automatiquement les quotes et les valeurs NULL.
                 </p>
              </div>
           </div>

           <div className="lg:col-span-2 space-y-8">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 blur opacity-30 group-hover:opacity-100 transition duration-1000" />
                <textarea
                  value={sql}
                  onChange={(e) => setSql(e.target.value)}
                  className="relative h-[600px] w-full rounded-[40px] bg-black/50 border border-white/10 p-10 font-mono text-[11px] text-amber-500 focus:border-amber-500 outline-none transition-all placeholder:text-neutral-800 scrollbar-hide"
                  placeholder="INSERT INTO `table` VALUES (1, 'Exemple', ...);"
                />
              </div>

              <button
                onClick={handleImport}
                disabled={loading || !sql.trim()}
                className="w-full h-24 rounded-[32px] bg-white text-black font-black uppercase tracking-[0.3em] text-xs hover:bg-amber-500 transition-all active:scale-[0.98] flex items-center justify-center gap-4 disabled:opacity-30 disabled:grayscale group"
              >
                {loading ? (
                  <div className="h-6 w-6 border-4 border-black/20 border-t-black rounded-full animate-spin" />
                ) : (
                  <>
                    <UploadCloud className="h-6 w-6 group-hover:bounce transition-transform" />
                    Lancer l'injection des données
                  </>
                )}
              </button>

              {status && (
                <div className={`rounded-[32px] p-8 border animate-in slide-in-from-top flex items-start gap-6 ${
                  status.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 
                  status.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                  'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}>
                  {status.type === 'success' ? <CheckCircle2 className="h-6 w-6 flex-shrink-0" /> : <AlertCircle className="h-6 w-6 flex-shrink-0" />}
                  <div>
                    <h5 className="font-black uppercase tracking-widest text-[10px] mb-2">{status.type === 'success' ? 'Migration Réussie' : status.type === 'error' ? 'Échec' : 'Traitement'}</h5>
                    <p className="text-lg font-medium">{status.message}</p>
                  </div>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}

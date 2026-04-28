import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Play, Calendar, Search, ChevronLeft, Heart, Eye } from "lucide-react";
import { useState, useMemo } from "react";
import { playTrack } from "./__root";
import { Pagination } from "~/components/Pagination";

export const Route = createFileRoute("/emissions")({
  head: () => ({
    meta: [{ title: "Émissions & Programmes | RadioChaabi" }],
  }),
  component: EmissionsPage,
});

const fixPath = (p: string) => {
  if (!p) return "";
  if (p.startsWith("http") || p.startsWith("/music/") || p.startsWith("data:")) return p;
  if (!p.includes('.') && p.length > 15) return p;
  return `/music/${p}`;
};

function SafeImage({ src, className, alt }: { src: string, className?: string, alt?: string }) {
  const storageUrl = useQuery(api.radio.getFileUrl, 
    (!src || src.startsWith('http') || src.startsWith('/') || src.includes('.')) ? "skip" as any : { storageId: src as any }
  );
  const finalSrc = storageUrl || fixPath(src);
  return <img src={finalSrc} className={className} alt={alt} />;
}

const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return "Archive";
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Archive";
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  } catch (e) {
    return "Archive";
  }
};

function EmissionsPage() {
  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([]);
  
  // Use useQuery for real-time search instead of paginated query when searching
  const isSearching = search.length > 0 || selectedYear !== "";
  
  const searchResults = useQuery(api.radio.searchEmissions, 
    isSearching ? { query: search, year: selectedYear } : "skip" as any
  );

  const { data: paginatedData } = useSuspenseQuery(convexQuery(api.radio.listEmissionsPaginated, { 
    paginationOpts: { numItems: 8, cursor } 
  }));
  
  const incView = useMutation(api.radio.incrementView);
  const toggleLike = useMutation(api.radio.toggleLike);

  // Determine which data to show
  const emissionsToShow = isSearching ? (searchResults || []) : (paginatedData.page || []);

  const handlePlay = (e: any) => {
    playTrack({ ...e, image: e.image || "/music/img_chaabi/mail.jpeg" });
    incView({ table: "emissions", id: e._id });
  };

  const handleNextPage = () => {
    if (paginatedData.continueCursor) {
      setCursorHistory([...cursorHistory, cursor]);
      setCursor(paginatedData.continueCursor);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePreviousPage = () => {
    const prevCursor = cursorHistory[cursorHistory.length - 1];
    setCursor(prevCursor);
    setCursorHistory(cursorHistory.slice(0, -1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Generate years list (e.g., from 1990 to now)
  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const startYear = 1970;
    return Array.from({ length: currentYear - startYear + 1 }, (_, i) => String(currentYear - i));
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pt-24 md:pt-40 pb-32">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-16">
          <div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-amber-600 mb-3 italic">Le Son des Archives</h2>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase text-stone-900 leading-none italic">Emissions.</h1>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            {/* YEAR DROPDOWN */}
            <div className="relative group w-full md:w-40">
               <select 
                 value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}
                 className="w-full h-16 rounded-3xl bg-white border border-stone-100 px-6 text-[10px] font-black uppercase tracking-widest outline-none focus:border-amber-400 appearance-none shadow-xl shadow-stone-200/20 cursor-pointer"
               >
                 <option value="">Toutes les Années</option>
                 {years.map(y => <option key={y} value={y}>{y}</option>)}
               </select>
               <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-stone-300 group-hover:text-amber-500">
                 <ChevronLeft className="h-4 w-4 -rotate-90" />
               </div>
            </div>

            {/* SEARCH BAR */}
            <div className="relative group w-full md:w-80">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-300 group-focus-within:text-amber-600 transition-colors" />
              <input 
                value={search} onChange={(e) => setSearch(e.target.value)} 
                placeholder="Numéro, invité, mot-clé..." 
                className="w-full h-16 rounded-3xl bg-white border border-stone-100 pl-14 pr-6 text-sm font-bold focus:border-amber-400 outline-none transition-all shadow-xl shadow-stone-200/20" 
              />
            </div>
          </div>
        </div>

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          {emissionsToShow.length === 0 ? (
             <div className="col-span-full py-40 text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-stone-300 italic mb-4">Aucun résultat</p>
                <p className="text-2xl font-black italic text-stone-900">Les archives sont silencieuses.</p>
             </div>
          ) : emissionsToShow.map((e: any) => (
            <div key={e._id} className="group flex flex-col bg-white rounded-[64px] border border-stone-100 p-8 hover:border-amber-300 hover:shadow-2xl hover:shadow-stone-200/50 transition-all duration-500">
              <div className="flex items-center justify-between mb-6 px-4">
                <div className="rounded-full bg-amber-50 px-5 py-2 text-[9px] font-black uppercase tracking-widest text-amber-600 border border-amber-100 shadow-sm">Épisode {e.numero_emission || "Arc"}</div>
              </div>
              <div className="relative aspect-video mb-10 overflow-hidden rounded-[48px] bg-stone-50 border border-stone-50">
                <SafeImage src={e.image} className="h-full w-full object-fill transition duration-1000 group-hover:scale-110" alt={e.titre} />
                <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-sm">
                   <button onClick={() => handlePlay(e)} className="h-20 w-20 rounded-[32px] bg-white text-stone-900 flex items-center justify-center shadow-2xl transform scale-75 group-hover:scale-100 transition-all"><Play className="h-8 w-8 fill-current ml-1" /></button>
                </div>
              </div>

              <div className="flex-1 flex flex-col px-2">
                <h3 className="text-2xl font-black tracking-tight group-hover:text-amber-600 transition-colors uppercase italic leading-tight mb-4">{e.titre}</h3>
                <p className="text-stone-400 text-[11px] leading-relaxed mb-10 line-clamp-3 font-medium italic">"{e.description || "Une plongée fascinante dans les archives sonores de la radio nationale."}"</p>

                {/* GUESTS SECTION */}
                {e.guests && e.guests.length > 0 && (
                  <div className="mb-10 flex flex-wrap gap-2.5">
                    {e.guests.map((g: any, idx: number) => (
                      <Link 
                        key={idx} 
                        to={g.type === 'internal' ? "/artistes/$id" : "/guests/$id"} 
                        params={g.type === 'internal' ? { id: g._id } : { id: g.nom }} 
                        className="px-4 py-2 rounded-2xl bg-stone-50 border border-stone-100 text-[10px] font-black uppercase tracking-tight text-stone-600 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700 transition-all shadow-sm"
                      >
                        {g.nom}
                      </Link>
                    ))}
                  </div>
                )}
                
                <div className="mt-auto pt-8 border-t border-stone-50 flex items-center justify-between">
                   <div className="flex items-center gap-2.5 text-stone-300 font-black uppercase text-[10px]"><Calendar className="h-4 w-4" /> {formatDate(e.date_emission)}</div>
                   <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-stone-50 text-stone-600 font-black text-[10px] border border-stone-100">
                        <Eye className="h-3.5 w-3.5 text-amber-500" /> 
                        <span>{e.views || 0} vues</span>
                      </div>
                      <button 
                        onClick={(ev) => { 
                          ev.stopPropagation(); 
                          toggleLike({ table: "emissions", id: e._id }); 
                        }} 
                        className="group/heart flex items-center gap-1.5 transition-all active:scale-90"
                      >
                        <Heart className={`h-5 w-5 transition-all ${e.likes > 0 ? 'text-red-500 fill-red-500' : 'text-stone-300 group-hover/heart:text-red-400'}`} />
                        <span className={`text-[10px] font-black ${e.likes > 0 ? 'text-red-500' : 'text-stone-300'}`}>{e.likes || 0}</span>
                      </button>
                   </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {!isSearching && (
          <Pagination 
            currentPage={cursorHistory.length}
            canPreviousPage={cursorHistory.length > 0}
            canNextPage={!paginatedData.isDone}
            onNextPage={handleNextPage}
            onPreviousPage={handlePreviousPage}
          />
        )}
      </div>
    </div>
  );
}

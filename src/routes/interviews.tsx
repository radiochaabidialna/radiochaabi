import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Play, Calendar, Search, Heart, Mic2, Eye, Loader2 } from "lucide-react";
import { useState, useMemo } from "react";
import { playTrack } from "./__root";
import { Pagination } from "~/components/Pagination";

export const Route = createFileRoute("/interviews")({
  head: () => ({
    meta: [{ title: "Entretiens & Interviews | RadioChaabi" }],
  }),
  component: InterviewsPage,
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
    if (isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  } catch (e) {
    return dateStr;
  }
};

function InterviewsPage() {
  const [cursor, setCursor] = useState<string | null>(null);
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([]);
  const [search, setSearch] = useState("");

  const { data: paginatedData } = useSuspenseQuery(
    convexQuery(api.radio.listInterviewsPaginated, { 
      paginationOpts: { numItems: 8, cursor } 
    })
  );
  
  // Server-side search results
  const searchResults = useQuery(api.radio.searchInterviews, search.length >= 2 ? { query: search } : "skip" as any);

  const incView = useMutation(api.radio.incrementView);
  const toggleLike = useMutation(api.radio.toggleLike);
  
  const displayInterviews = useMemo(() => {
    if (search.length >= 2) {
      return searchResults || [];
    }
    return paginatedData.page || [];
  }, [search, searchResults, paginatedData.page]);

  const handlePlay = (iv: any) => {
    playTrack({
      ...iv,
      artist_name: iv.artiste_nom,
      image: iv.image || "/music/img_chaabi/mail.jpeg"
    });
    incView({ table: "interviews", id: iv._id });
  };

  const handleLike = (id: any, ev: React.MouseEvent) => {
    ev.stopPropagation();
    toggleLike({ table: "interviews", id });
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

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pt-20 md:pt-32 pb-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <h2 className="text-[8px] font-black uppercase tracking-[0.4em] text-amber-600 mb-2">Moments d'Antenne</h2>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase text-stone-900 leading-none italic">Interviews.</h1>
          </div>
          
          <div className="relative group w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-300 group-focus-within:text-amber-600 transition-colors" />
            <input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Chercher un artiste..."
              className="w-full h-14 rounded-2xl bg-white border border-stone-200 pl-12 pr-4 text-xs font-bold shadow-sm focus:border-amber-400 outline-none transition-all"
            />
            {search.length >= 2 && searchResults === undefined && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500 animate-spin" />
            )}
          </div>
        </div>

        {/* List Grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {displayInterviews.length === 0 && search.length >= 2 && searchResults !== undefined ? (
            <div className="col-span-full py-32 text-center border-2 border-dashed border-stone-100 rounded-[64px]">
               <Mic2 className="h-12 w-12 text-stone-100 mx-auto mb-4" />
               <p className="text-stone-300 font-black uppercase text-xs tracking-widest italic">Aucun entretien trouvé pour "{search}"</p>
            </div>
          ) : displayInterviews.map((iv: any) => (
            <div 
              key={iv._id} 
              className="group bg-white rounded-[48px] p-8 border border-stone-200 hover:border-amber-300 hover:shadow-2xl hover:shadow-stone-200/50 transition-all flex flex-col"
            >
              <div className="flex items-center gap-2 mb-6 px-2">
                 <Mic2 className="h-3.5 w-3.5 text-amber-500" />
                 <span className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-600">Conversation</span>
              </div>
              <div className="relative aspect-square mb-8 overflow-hidden rounded-[32px] bg-stone-100 border border-stone-100">
                <SafeImage src={iv.image} className="h-full w-full object-fill transition duration-1000 group-hover:scale-110" alt={iv.artiste_nom} />
                <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm flex items-center justify-center">
                   <button 
                     onClick={() => handlePlay(iv)}
                     className="h-16 w-16 rounded-3xl bg-white text-stone-900 flex items-center justify-center shadow-2xl transform scale-75 group-hover:scale-100 transition-all"
                   >
                     <Play className="h-6 w-6 fill-current" />
                   </button>
                </div>
              </div>
              
              <div className="flex-1 flex flex-col">
                 <h3 className="text-xl font-black uppercase italic tracking-tighter text-stone-900 group-hover:text-amber-600 transition-colors leading-tight mb-6">
                   {iv.artiste_nom}
                 </h3>
                 
                 <div className="mt-auto pt-6 border-t border-stone-50 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-stone-300">
                       <Calendar className="h-3.5 w-3.5" />
                       <span className="text-[9px] font-black uppercase tracking-widest">{formatDate(iv.date_interview)}</span>
                    </div>
                    <div className="flex items-center gap-5">
                       <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-stone-50 text-stone-600 font-black text-[10px] border border-stone-100">
                          <Eye className="h-3.5 w-3.5 text-amber-500" />
                          <span>{iv.views || 0} vues</span>
                       </div>
                       <button 
                         onClick={(e) => handleLike(iv._id, e)}
                         className="group/heart flex items-center gap-1.5 transition-all active:scale-90"
                       >
                          <Heart className={`h-4 w-4 transition-all ${iv.likes > 0 ? 'fill-red-500 text-red-500 scale-110' : 'text-stone-300 group-hover/heart:text-red-400'}`} />
                          <span className={`text-[10px] font-black ${iv.likes > 0 ? 'text-red-500' : 'text-stone-300'}`}>{iv.likes || 0}</span>
                       </button>
                    </div>
                 </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination only shown when not searching */}
        {search.length < 2 && (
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

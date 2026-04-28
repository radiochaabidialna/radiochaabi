import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Play, ChevronRight, Heart, Music, Eye, Quote, MessageSquare, Send, Database, Loader2 } from "lucide-react";
import { useState } from "react";
import { playTrack } from "./__root";

const fixPath = (p: string) => {
  if (!p) return "";
  if (p.startsWith("http") || p.startsWith("/music/") || p.startsWith("data:")) return p;
  if (!p.includes('.') && p.length > 15) return p;
  return "/music/" + p;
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
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  } catch (e) {
    return "Archive";
  }
};

function MarqueeTicker() {
  const stats = useQuery(api.radio.getAdminStats);
  if (!stats) return null;
  return (
    <div className="bg-stone-900 text-white/40 py-2 overflow-hidden border-b border-white/5 select-none pointer-events-none">
       <div className="flex animate-[marquee_30s_linear_infinite] whitespace-nowrap gap-12">
          {[...Array(4)].map((_, i) => (
             <div key={i} className="flex gap-12 items-center">
                <span className="text-[7px] font-black uppercase tracking-[0.4em] flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-amber-500" /> {stats.counts.artistes} ARTISTES ARCHIVÉS</span>
                <span className="text-[7px] font-black uppercase tracking-[0.4em] flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-amber-500" /> {stats.counts.chansons} TITRES DISPONIBLES</span>
                <span className="text-[7px] font-black uppercase tracking-[0.4em] flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-amber-500" /> {stats.stats.totalViews} AUDITIONS GLOBALES</span>
                <span className="text-[7px] font-black uppercase tracking-[0.4em] flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-amber-500" /> PATRIMOINE CHAABI ALGÉRIEN</span>
             </div>
          ))}
       </div>
    </div>
  )
}

function HomePage() {
  const { data: homeData } = useSuspenseQuery(convexQuery(api.radio.getHomeData, {}));
  const { data: popularData } = useSuspenseQuery(convexQuery(api.radio.getPopularData, {}));
  const incView = useMutation(api.radio.incrementView);
  const toggleLike = useMutation(api.radio.toggleLike);

  const [activeBouqalla, setActiveBouqalla] = useState<any>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const handlePlay = (item: any, table: string) => {
    playTrack(item);
    incView({ table, id: item._id });
  };

  const handleLike = (id: any, table: string, ev: React.MouseEvent) => {
    ev.stopPropagation();
    toggleLike({ id, table });
  };

  const drawBouqalla = async () => {
    if (isSpinning || !homeData.latestBouqallas?.length) return;
    setIsSpinning(true);
    setActiveBouqalla(null);
    await new Promise(r => setTimeout(r, 1500));
    const randomIndex = Math.floor(Math.random() * homeData.latestBouqallas.length);
    setActiveBouqalla(homeData.latestBouqallas[randomIndex]);
    setIsSpinning(false);
  };

  return (
    <div className="bg-[#FAF9F6] text-stone-900 pb-32">
      <MarqueeTicker />
      <main className="pt-24 md:pt-32 space-y-32 md:space-y-48 overflow-hidden">
        <section className="relative px-6">
          <div className="mx-auto max-w-7xl relative">
            <div className="grid lg:grid-cols-2 items-center gap-16 md:gap-24">
              <div className="relative z-10">
                <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-amber-100 px-5 py-2 text-[10px] font-black tracking-widest text-amber-700 uppercase">
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" /> Live Radio
                </div>
                <h1 className="mb-8 text-4xl md:text-5xl lg:text-7xl font-black leading-[0.9] tracking-tighter text-stone-900 uppercase italic">L'Âme du <br /><span className="text-amber-600 font-arabic tracking-normal not-italic">Patrimoine</span>.</h1>
                <p className="mb-12 max-w-lg text-sm md:text-base font-medium text-stone-500 italic">Découvrez les archives sonores du Chaabi et du Malouf Algérien.</p>
                <Link to="/chansons" className="inline-flex items-center gap-4 rounded-3xl bg-stone-900 px-10 py-5 font-black text-white hover:bg-amber-600 transition shadow-2xl text-xs uppercase tracking-widest"><Play className="h-4 w-4 fill-current text-amber-500" /> Écouter</Link>
              </div>
              <div className="relative aspect-square lg:aspect-auto lg:h-[600px] overflow-hidden rounded-[56px] bg-stone-100 shadow-2xl border-8 border-white">
                <img src="/music/img_chaabi/mail.jpeg" className="h-full w-full object-fill" alt="" />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-24">
            <div className="bg-white rounded-[64px] p-10 border border-stone-100 shadow-2xl">
              <h3 className="text-3xl font-black tracking-tighter text-stone-900 italic uppercase mb-10">Populaires.</h3>
              <div className="space-y-4">
                {(popularData.topSongs || []).map((song: any, idx: number) => (
                  <div key={song._id} onClick={() => handlePlay(song, 'chansons')} className="group cursor-pointer flex items-center gap-5 p-3 rounded-3xl hover:bg-stone-50 transition border border-transparent hover:border-amber-100">
                    <span className="text-xl font-black text-stone-100 group-hover:text-amber-200 transition w-8 text-center italic">{idx + 1}</span>
                    <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl bg-stone-100"><SafeImage src={song.image} className="h-full w-full object-fill" alt="" /></div>
                    <div className="flex-1 min-w-0"><h4 className="text-sm font-black text-stone-900 truncate uppercase leading-none">{song.titre}</h4><p className="text-[9px] font-bold text-stone-400 mt-2">{song.artist_name}</p></div>
                    <div className="flex items-center gap-6"><div className="hidden sm:flex items-center gap-1.5 text-[10px] font-black text-stone-900"><Eye className="h-3 w-3 text-stone-300" /> {song.views || 0}</div><button onClick={(e) => handleLike(song._id, 'chansons', e)}><Heart className={`h-5 w-5 ${song.likes > 0 ? 'fill-red-500 text-red-500' : 'text-stone-200'}`} /></button></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col">
              <h3 className="text-3xl font-black tracking-tighter text-stone-900 italic uppercase leading-none mb-10">Nouveautés.</h3>
              <div className="grid grid-cols-2 gap-6">
                {(homeData.latestArtists || []).slice(0, 4).map((artist: any) => (
                  <Link key={artist._id} to="/artistes/$id" params={{ id: artist._id } as any} className="group relative overflow-hidden rounded-[48px] aspect-square bg-stone-100 border border-stone-50 shadow-sm">
                    <SafeImage src={artist.image} className="h-full w-full object-fill transition duration-1000 group-hover:scale-110" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <h4 className="text-lg font-black text-white uppercase italic leading-none">{artist.nom}</h4>
                      <div className="flex items-center gap-4 mt-4 opacity-0 group-hover:opacity-100 transition-opacity"><span className="text-[10px] font-black text-amber-500 flex items-center gap-1.5"><Eye className="h-4 w-4" /> {artist.views || 0}</span><span className="text-[10px] font-black text-white flex items-center gap-1.5"><Heart className="h-4 w-4" /> {artist.likes || 0}</span></div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6">
            <h3 className="text-4xl md:text-5xl font-black tracking-tighter text-stone-900 uppercase italic mb-16">Emissions.</h3>
            <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
              {(homeData.recentEmissions || []).map((e: any) => (
                <div key={e._id} className="group bg-white rounded-[56px] border border-stone-100 p-6 hover:border-amber-200 transition-all flex flex-col">
                  <div className="mb-4 rounded-full bg-amber-50 px-4 py-1.5 text-[8px] font-black uppercase tracking-widest text-amber-600 border border-amber-100 self-start">Épisode {e.numero_emission}</div>
                  <div className="relative mb-8 aspect-video overflow-hidden rounded-[32px] bg-stone-50 border border-stone-50">
                    <SafeImage src={e.image} alt={e.titre} className="h-full w-full object-fill transition duration-1000 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-sm">
                       <button onClick={() => handlePlay(e, 'emissions')} className="h-14 w-14 rounded-2xl bg-white text-stone-900 flex items-center justify-center shadow-2xl transform scale-75 group-hover:scale-100 transition-all"><Play className="h-6 w-6 fill-current" /></button>
                    </div>
                  </div>
                  <div className="px-2 flex-1 flex flex-col">
                    <h4 className="mb-3 text-lg font-black tracking-tighter text-stone-900 group-hover:text-amber-600 transition uppercase italic leading-tight">{e.titre}</h4>
                    <div className="mb-4 flex flex-wrap gap-1.5">{e.guests?.slice(0, 2).map((g: any, i: number) => (<span key={i} className="text-[8px] font-black uppercase bg-stone-50 px-2 py-1 rounded-md text-stone-400">{g.nom}</span>))}</div>
                    <div className="mt-auto pt-6 border-t border-stone-50 flex items-center justify-between text-stone-300">
                       <span className="text-[8px] font-black uppercase">{formatDate(e.date_emission)}</span>
                       <div className="flex items-center gap-3">
                         <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-stone-50 text-stone-500 text-[8px] font-black border border-stone-100"><Eye className="h-2.5 w-2.5 text-amber-500" /> {e.views || 0}</div>
                         <button onClick={(ev) => handleLike(e._id, 'emissions', ev)} className="group/heart transition-all active:scale-90"><Heart className={`h-4 w-4 ${e.likes > 0 ? 'fill-red-500 text-red-500' : 'text-stone-300 group-hover/heart:text-red-400'}`} /></button>
                       </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
        </section>

        <section className="bg-stone-900 py-24 md:py-32 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#FAF9F6] to-transparent" />
           <div className="max-w-7xl mx-auto px-6 mb-12 relative z-10">
              <h2 className="text-3xl md:text-5xl font-black italic uppercase tracking-tighter text-white leading-none mb-3">Patrimoine<span className="text-amber-500">.</span></h2>
              <p className="text-[9px] font-black uppercase tracking-[0.4em] text-stone-500 italic">Exploration des maîtres du genre</p>
           </div>
           <div className="flex overflow-x-auto no-scrollbar gap-8 px-6 md:px-[calc((100vw-80rem)/2)] pb-20">
              {(homeData.featuredArtists || []).map((artist: any) => (
                 <Link key={artist._id} to="/artistes/$id" params={{ id: artist._id } as any} className="flex-shrink-0 w-64 md:w-80 group no-underline">
                    <div className="relative aspect-[4/5] rounded-[48px] overflow-hidden bg-stone-800 shadow-2xl mb-8 border border-white/5">
                       <SafeImage src={artist.image} className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={artist.nom} />
                       <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                       <div className="absolute bottom-8 left-8 right-8">
                          <h3 className="text-xl md:text-2xl font-black italic uppercase tracking-tighter text-white leading-tight mb-2">{artist.nom}</h3>
                          <div className="flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-amber-500" /><span className="text-[8px] font-black uppercase tracking-widest text-amber-500/80">Explorer l'œuvre</span></div>
                       </div>
                    </div>
                 </Link>
              ))}
              <Link to="/artistes" className="flex-shrink-0 w-64 md:w-80 h-[400px] md:h-[500px] rounded-[48px] border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-6 group hover:border-amber-500/50 transition-all">
                 <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center text-white group-hover:bg-amber-500 group-hover:text-stone-900 transition-all"><ChevronRight className="h-8 w-8" /></div>
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-stone-600 group-hover:text-white transition-colors">Tous les Maîtres</span>
              </Link>
           </div>
           <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#FAF9F6] to-transparent" />
        </section>

        <section className="mx-auto max-w-7xl px-6">
           <div className="grid lg:grid-cols-2 gap-16 md:gap-32 items-start">
              <div className="space-y-12">
                 <div className="flex items-center justify-between">
                   <h3 className="text-4xl font-black tracking-tighter text-stone-900 italic uppercase flex items-center gap-4"><Quote className="h-8 w-8 text-amber-500" /> Bouqalla.</h3>
                   <span className="text-[8px] font-black uppercase tracking-widest text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-100">Tradition</span>
                 </div>
                 <div className="relative min-h-[500px] bg-white rounded-[64px] border border-stone-100 shadow-2xl flex flex-col items-center justify-center p-8 md:p-12 overflow-hidden group">
                    <div className="absolute inset-0 overflow-y-auto no-scrollbar p-8 md:p-12 flex flex-col items-center justify-center">
                       <div className={`absolute -bottom-20 -right-20 h-64 w-64 bg-amber-500/5 rounded-full blur-3xl transition-all duration-1000 ${isSpinning ? 'scale-150 opacity-100' : 'scale-100 opacity-50'}`} />
                       {!activeBouqalla && !isSpinning && (
                          <div className="text-center relative z-10 space-y-8">
                             <div className="h-24 w-24 bg-stone-900 rounded-[32px] flex items-center justify-center mx-auto shadow-2xl rotate-3 group-hover:rotate-6 transition-transform"><Database className="h-10 w-10 text-amber-500" /></div>
                             <div><p className="text-stone-900 font-black uppercase text-xl italic tracking-tighter mb-2">Tirez votre Bouqalla</p><p className="text-stone-400 text-[10px] font-bold uppercase tracking-widest leading-relaxed">Cliquez pour découvrir votre poème du jour</p></div>
                             <button onClick={drawBouqalla} className="bg-amber-600 text-white px-10 py-5 rounded-3xl font-black uppercase tracking-widest text-[10px] hover:bg-stone-900 transition-all shadow-xl active:scale-95">Lancer le destin</button>
                          </div>
                       )}
                       {isSpinning && (
                          <div className="text-center relative z-10 space-y-6">
                             <Loader2 className="h-12 w-12 text-amber-500 animate-spin mx-auto" />
                             <p className="text-[10px] font-black uppercase tracking-[0.4em] text-stone-300 animate-pulse">Le sort en est jeté...</p>
                          </div>
                       )}
                       {activeBouqalla && !isSpinning && (
                          <div className="w-full text-center relative z-10 animate-in fade-in zoom-in duration-700 space-y-6 py-4">
                             <div className="text-amber-600 font-arabic text-3xl md:text-4xl leading-loose drop-shadow-sm">{activeBouqalla.arabe}</div>
                             <div className="space-y-4">
                                <p className="text-stone-500 text-sm md:text-base font-medium italic leading-relaxed max-w-md mx-auto">"{activeBouqalla.francais}"</p>
                                {activeBouqalla.phonetic && (
                                  <p className="text-[10px] font-bold text-stone-300 uppercase tracking-widest max-w-xs mx-auto italic">{activeBouqalla.phonetic}</p>
                                )}
                             </div>
                             <div className="flex items-center justify-center gap-6 pt-8 border-t border-stone-50"><span className="text-[10px] font-black uppercase tracking-[0.3em] text-stone-300">Bouqalla N°{activeBouqalla.num}</span><button onClick={drawBouqalla} className="text-amber-600 font-black uppercase tracking-widest text-[10px] hover:text-stone-900 transition-colors">Rejouer →</button></div>
                          </div>
                       )}
                    </div>
                 </div>
              </div>
              <div className="space-y-12">
                 <h3 className="text-4xl font-black tracking-tighter text-stone-900 italic uppercase flex items-center gap-4"><Send className="h-8 w-8 text-amber-500" /> Dédicaces.</h3>
                 <div className="grid gap-6">
                    {(homeData.latestDedicaces || []).slice(0, 3).map((d: any) => (
                       <div key={d._id} className="bg-stone-900 p-8 rounded-[40px] shadow-2xl relative overflow-hidden group">
                          <div className="absolute -bottom-4 -right-4 opacity-10 group-hover:opacity-20 transition-opacity"><Music className="h-24 w-24 text-white" /></div>
                          <div className="relative z-10">
                             <div className="flex items-center gap-3 mb-6">
                                <div className="h-8 w-8 rounded-full bg-amber-500 flex items-center justify-center text-stone-900 text-[10px] font-black uppercase">{d.nom ? d.nom[0] : "?"}</div>
                                <div className="text-white text-[10px] font-black uppercase tracking-widest">{d.nom} <span className="text-stone-500 mx-2">pour</span> {d.pour}</div>
                             </div>
                             <p className="text-stone-400 text-xs font-medium italic mb-6 leading-relaxed">"{d.description}"</p>
                             <div className="flex items-center justify-between">
                                <span className="text-[8px] font-black text-stone-600 uppercase tracking-[0.3em]">{formatDate(d.created_at)}</span>
                                <button onClick={(ev) => handleLike(d._id, 'dedicaces', ev)} className="flex items-center gap-2"><Heart className={`h-4 w-4 ${d.likes > 0 ? 'fill-red-500 text-red-500' : 'text-stone-700'}`} /> <span className="text-[10px] font-black text-white">{d.likes || 0}</span></button>
                             </div>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           </div>
        </section>

        <section className="mx-auto max-w-7xl px-6">
            <h3 className="text-4xl md:text-5xl font-black tracking-tighter text-stone-900 uppercase italic mb-16 flex items-center gap-6"><MessageSquare className="h-10 w-10 text-amber-500" /> Commentaires.</h3>
            <div className="grid gap-8 md:grid-cols-3">
              {(homeData.latestCommentaires || []).map((c: any) => (
                <div key={c._id} className="bg-white p-10 rounded-[56px] border border-stone-100 shadow-xl relative flex flex-col">
                  <div className="flex items-center gap-4 mb-8">
                     <div className="h-12 w-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-black uppercase">{c.nom ? c.nom[0] : "?"}</div>
                     <div><div className="text-sm font-black text-stone-900 uppercase">{c.nom}</div><div className="text-[8px] font-black text-stone-300 uppercase tracking-widest">{formatDate(c.created_at)}</div></div>
                  </div>
                  <p className="text-stone-500 text-sm font-medium italic leading-relaxed mb-8 flex-1">"{c.message}"</p>
                  <div className="pt-6 border-t border-stone-50"><Link to="/commentaires" className="text-[9px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2 group">Lire la suite <ChevronRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" /></Link></div>
                </div>
              ))}
            </div>
        </section>
      </main>
    </div>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "RadioChaabi | L'âme de l'Algérie" }] }),
  component: HomePage,
});

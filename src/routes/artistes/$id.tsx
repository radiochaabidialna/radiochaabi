import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '../../../convex/_generated/api'
import { Disc, Play, User, X, ChevronLeft, Calendar, Mic2, Heart, Music, Sparkles, Eye } from 'lucide-react'
import { useMutation, useQuery } from 'convex/react'
import { playTrack } from '../__root'
import * as React from 'react'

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
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  } catch (e) {
    return "Archive";
  }
};

function ArtistDetailPage() {
  const { id } = Route.useParams();
  const { data: artist } = useSuspenseQuery(convexQuery(api.radio.getArtistDetails, { id: id as any }));
  const incView = useMutation(api.radio.incrementView);
  const toggleLike = useMutation(api.radio.toggleLike);
  const [activeTab, setActiveTab] = React.useState<'songs' | 'interviews'>('songs');

  const handlePlay = (track: any, type: 'song' | 'interview') => {
    playTrack({
      ...track,
      artist_name: artist.nom,
      image: track.image || artist.image || "/music/img_chaabi/mail.jpeg"
    });
    incView({ table: type === 'song' ? 'chansons' : 'interviews', id: track._id });
  };

  const handleLike = (id: any, table: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleLike({ id, table });
  };

  if (!artist) return null;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pb-32">
      <div className="pt-24 md:pt-32 px-6">
        <div className="mx-auto max-w-5xl bg-white rounded-[48px] border border-stone-100 shadow-2xl shadow-stone-200/50 overflow-hidden">
          <div className="flex flex-col md:flex-row items-center">
            <div className="w-full md:w-[350px] lg:w-[400px] h-[350px] md:h-[450px] bg-stone-100 relative group overflow-hidden border-b md:border-b-0 md:border-r border-stone-50">
              <SafeImage src={artist.image} className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={artist.nom} />
              <div className="absolute inset-0 bg-stone-900/10 group-hover:bg-stone-900/40 transition-all duration-500" />
            </div>
            <div className="flex-1 p-8 md:p-12 lg:p-16 flex flex-col justify-center">
              <div>
                <Link to="/artistes" className="inline-flex items-center gap-2 text-stone-400 hover:text-amber-600 transition-colors mb-6 group">
                  <ChevronLeft className="h-3 w-3 transition-transform group-hover:-translate-x-1" />
                  <span className="text-[8px] font-black uppercase tracking-widest">Artistes</span>
                </Link>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[9px] font-black uppercase tracking-widest mb-4">
                  <Sparkles className="h-3 w-3" /> Artiste du Patrimoine
                </div>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-stone-900 tracking-tighter uppercase italic leading-none mb-2">{artist.nom}<span className="text-amber-500">.</span></h1>
                <p className="text-[9px] font-black text-stone-300 uppercase tracking-[0.4em]">Algérie / Musique Chaabi</p>
              </div>
              <div className="mt-8 bg-stone-50 rounded-[32px] p-6 relative border border-stone-100">
                <p className="text-sm text-stone-600 leading-relaxed font-medium italic">"{artist.bio || "Une figure emblématique du patrimoine chaabi algérien."}"</p>
              </div>
              <div className="flex flex-wrap gap-6 items-center pt-8">
                 <div className="flex items-center gap-3"><div className="h-9 w-9 rounded-xl bg-stone-900 flex items-center justify-center"><Music className="h-4 w-4 text-amber-500" /></div><div><p className="text-[7px] font-black uppercase tracking-widest text-stone-400">Titres</p><p className="text-lg font-black italic">{artist.songs?.length || 0}</p></div></div>
                 <div className="flex items-center gap-3"><div className="h-9 w-9 rounded-xl bg-stone-100 flex items-center justify-center border border-stone-200"><Eye className="h-4 w-4 text-amber-500" /></div><div><p className="text-[7px] font-black uppercase tracking-widest text-stone-400">Vues</p><p className="text-lg font-black italic">{artist.views || 0}</p></div></div>
                 <button onClick={(e) => handleLike(artist._id, 'artistes', e)} className="flex items-center gap-3 group px-5 py-2.5 rounded-2xl bg-white border border-stone-100 hover:border-red-100 shadow-sm transition-all active:scale-95"><Heart className={`h-4 w-4 transition-all ${artist.likes > 0 ? 'fill-red-500 text-red-500 scale-110' : 'text-stone-200 group-hover:text-red-400'}`} /><div><p className="text-[7px] font-black uppercase tracking-widest text-stone-400">Soutiens</p><p className="text-lg font-black italic">{artist.likes || 0}</p></div></button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-[20px] bg-stone-900 text-white flex items-center justify-center shadow-xl"><Disc className="h-6 w-6" /></div>
            <div><h2 className="text-3xl font-black uppercase tracking-tight italic">Contenu Archivé.</h2><p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mt-1">Exploration du patrimoine</p></div>
          </div>
          <div className="flex bg-stone-100 p-1 rounded-2xl border border-stone-200">
             <button onClick={() => setActiveTab('songs')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'songs' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}>Chansons ({artist.songs?.length || 0})</button>
             <button onClick={() => setActiveTab('interviews')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'interviews' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}>Interviews ({artist.interviews?.length || 0})</button>
          </div>
        </div>

        {activeTab === 'songs' ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 animate-in fade-in slide-in-from-bottom duration-700">
            {artist.songs?.map((song: any) => (
              <div key={song._id} onClick={() => handlePlay(song, 'song')} className="group bg-white rounded-[40px] p-6 border border-stone-100 hover:border-amber-300 transition-all cursor-pointer hover:shadow-2xl flex flex-col">
                <div className="relative aspect-video mb-6 overflow-hidden rounded-[28px] bg-stone-50 border border-stone-100">
                  <SafeImage src={song.image || artist.image} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                  <div className="absolute inset-0 flex items-center justify-center bg-stone-900/30 opacity-0 group-hover:opacity-100 transition-all"><Play className="h-10 w-10 text-white fill-current" /></div>
                </div>
                <div className="flex-1 flex flex-col">
                  <h4 className="text-base font-black truncate uppercase tracking-tighter text-stone-900 group-hover:text-amber-600 transition-colors leading-tight mb-6">{song.titre}</h4>
                  <div className="mt-auto pt-4 border-t border-stone-50 flex items-center justify-between text-stone-300">
                     <div className="flex items-center gap-3 text-stone-300"><Calendar className="h-3.5 w-3.5" /><span className="text-[9px] font-black uppercase tracking-widest">{formatDate(song.created_at)}</span></div>
                     <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-stone-50 text-stone-500 text-[8px] font-black border border-stone-100"><Eye className="h-2.5 w-2.5 text-amber-500" /> {song.views || 0}</div>
                        <button onClick={(e) => handleLike(song._id, 'chansons', e)} className="group/heart active:scale-90 transition-all"><Heart className={`h-4 w-4 ${song.likes > 0 ? 'fill-red-500 text-red-500 scale-110' : 'text-stone-300 group-hover/heart:text-red-400'}`} /></button>
                     </div>
                  </div>
                </div>
              </div>
            ))}
            {(!artist.songs || artist.songs.length === 0) && (<div className="col-span-full py-20 text-center bg-white rounded-[48px] border border-stone-100 italic text-stone-300 uppercase tracking-[0.4em] text-[10px]">Aucune chanson archivée pour cet artiste.</div>)}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 animate-in fade-in slide-in-from-bottom duration-700">
            {artist.interviews?.map((interview: any) => (
              <div key={interview._id} onClick={() => handlePlay(interview, 'interview')} className="group bg-stone-900 rounded-[40px] p-6 border border-stone-800 hover:border-amber-500 transition-all cursor-pointer hover:shadow-2xl flex flex-col">
                <div className="relative aspect-square mb-6 overflow-hidden rounded-[28px] bg-stone-800 border border-stone-800">
                  <SafeImage src={interview.image || artist.image} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                  <div className="absolute inset-0 flex items-center justify-center bg-stone-900/30 opacity-0 group-hover:opacity-100 transition-all"><Play className="h-10 w-10 text-white fill-current" /></div>
                </div>
                <div className="flex-1 flex flex-col">
                  <h4 className="text-base font-black truncate uppercase tracking-tighter text-white group-hover:text-amber-500 transition-colors leading-tight mb-6">Entretien exclusif</h4>
                  <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between text-stone-600">
                     <div className="flex items-center gap-3 text-stone-500"><Mic2 className="h-3.5 w-3.5" /><span className="text-[9px] font-black uppercase tracking-widest">{formatDate(interview.date_interview)}</span></div>
                     <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/5 text-stone-500 text-[8px] font-black border border-white/5"><Eye className="h-2.5 w-2.5 text-amber-500" /> {interview.views || 0}</div>
                        <button onClick={(e) => handleLike(interview._id, 'interviews', e)} className="group/heart active:scale-90 transition-all"><Heart className={`h-4 w-4 ${interview.likes > 0 ? 'fill-red-500 text-red-500 scale-110' : 'text-stone-700 group-hover/heart:text-red-400'}`} /></button>
                     </div>
                  </div>
                </div>
              </div>
            ))}
            {(!artist.interviews || artist.interviews.length === 0) && (<div className="col-span-full py-20 text-center bg-stone-900 rounded-[48px] border border-white/5 italic text-stone-700 uppercase tracking-[0.4em] text-[10px]">Aucune interview archivée.</div>)}
          </div>
        )}
      </div>
    </div>
  )
}

export const Route = createFileRoute('/artistes/$id')({
  head: ({ data }: any) => ({ meta: [{ title: `${data?.nom || 'Artiste'} | RadioChaabi` }] }),
  loader: async ({ context: { queryClient }, params: { id } }) => {
    return await queryClient.ensureQueryData(convexQuery(api.radio.getArtistDetails, { id: id as any }));
  },
  component: ArtistDetailPage,
})

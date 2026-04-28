import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '../../../convex/_generated/api'
import { Play, User, ChevronLeft, Mic2, Heart, Sparkles, Eye, Radio } from 'lucide-react'
import { useMutation, useQuery } from 'convex/react'
import { playTrack } from '../__root'

export const Route = createFileRoute('/guests/$id')({
  head: ({ data }: any) => ({
    meta: [{ title: `${data?.nom || 'Invité'} | RadioChaabi` }],
  }),
  loader: async ({ context: { queryClient }, params: { id } }) => {
    return await queryClient.ensureQueryData(
      convexQuery(api.radio.getGuestDetailsByName, { name: decodeURIComponent(id) })
    );
  },
  component: GuestDetailPage,
})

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

function GuestDetailPage() {
  const { id } = Route.useParams();
  const decodedId = decodeURIComponent(id);
  const { data: guest } = useSuspenseQuery(convexQuery(api.radio.getGuestDetailsByName, { name: decodedId }));
  const incView = useMutation(api.radio.incrementView);
  const toggleLike = useMutation(api.radio.toggleLike);

  if (!guest || !guest.nom) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-12 text-center">
        <Radio className="h-12 w-12 text-amber-500 mb-6 opacity-20" />
        <h1 className="text-2xl font-black uppercase italic tracking-tighter text-stone-900 mb-4">Profil Introuvable.</h1>
        <Link to="/emissions" className="bg-stone-900 text-white px-8 py-3 rounded-full font-black uppercase tracking-widest text-[9px] hover:bg-amber-600 transition-colors">Retour</Link>
      </div>
    );
  }

  const handlePlay = (track: any, type: 'song' | 'interview' | 'emission') => {
    playTrack({
      ...track,
      artist_name: guest.nom,
      image: track.image || "/music/img_chaabi/mail.jpeg"
    });
    incView({ table: type === 'song' ? 'chansons' : type === 'emission' ? 'emissions' : 'interviews', id: track._id });
  };

  const handleLike = (id: any, table: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleLike({ id, table });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pb-32">
      <div className="pt-24 md:pt-32 px-6">
        <div className="mx-auto max-w-5xl bg-white rounded-[48px] border border-stone-100 shadow-2xl shadow-stone-200/50 overflow-hidden">
          <div className="flex flex-col md:flex-row items-center">
            {/* Balanced Guest Image Container */}
            <div className="w-full md:w-[350px] lg:w-[400px] h-[350px] md:h-[450px] bg-stone-100 relative group overflow-hidden border-b md:border-b-0 md:border-r border-stone-50 flex items-center justify-center">
              {guest.image ? 
                <SafeImage src={guest.image} className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={guest.nom} /> 
                : <User className="h-32 w-32 text-stone-200" />
              }
              <div className="absolute inset-0 bg-stone-900/10 group-hover:bg-stone-900/40 transition-all duration-500" />
            </div>

            <div className="flex-1 p-8 md:p-12 lg:p-16 flex flex-col justify-center">
              <div>
                <Link to="/emissions" className="inline-flex items-center gap-2 text-stone-400 hover:text-amber-600 transition-colors mb-6 group">
                  <ChevronLeft className="h-3 w-3 transition-transform group-hover:-translate-x-1" />
                  <span className="text-[8px] font-black uppercase tracking-widest">Retour aux Émissions</span>
                </Link>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[9px] font-black uppercase tracking-widest mb-4">
                  <Sparkles className="h-3 w-3" /> Invité de Marque
                </div>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-stone-900 tracking-tighter uppercase italic leading-none mb-2">
                  {guest.nom}<span className="text-amber-500">.</span>
                </h1>
                <p className="text-[9px] font-black text-stone-300 uppercase tracking-[0.4em]">Témoignage & Culture / Radio Chaabi</p>
              </div>

              <div className="mt-8 bg-stone-50 rounded-[32px] p-6 relative border border-stone-100">
                <p className="text-sm text-stone-600 leading-relaxed font-medium italic">
                  "{guest.bio || "Une personnalité importante pour la préservation du patrimoine radiophonique."}"
                </p>
              </div>

              <div className="flex flex-wrap gap-6 items-center pt-8">
                 <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-stone-900 flex items-center justify-center"><Radio className="h-4 w-4 text-amber-500" /></div>
                    <div><p className="text-[7px] font-black uppercase tracking-widest text-stone-400">Passages</p><p className="text-lg font-black italic">{(guest.emissions?.length || 0) + (guest.interviews?.length || 0)}</p></div>
                 </div>
                 <div className="h-8 w-px bg-stone-100" />
                 <div className="flex items-center gap-2 text-amber-600"><Radio className="h-4 w-4" /><span className="text-[9px] font-black uppercase tracking-widest italic">Radio Archives</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 mt-20">
        <div className="lg:col-span-12 space-y-24">
            {guest.emissions && guest.emissions.length > 0 && (
              <section>
                <div className="flex items-center gap-4 mb-12">
                  <div className="h-12 w-12 rounded-[20px] bg-stone-900 text-white flex items-center justify-center shadow-xl"><Radio className="h-6 w-6" /></div>
                  <div><h2 className="text-3xl font-black uppercase tracking-tight italic">Émissions.</h2><p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mt-1">Interventions Radiophoniques</p></div>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {guest.emissions.map((e: any) => (
                    <div key={e._id} className="group bg-white rounded-[40px] p-8 border border-stone-100 hover:border-amber-300 transition-all hover:shadow-2xl flex flex-col justify-between">
                      <div>
                        <h3 className="text-xl font-black uppercase italic tracking-tighter mb-2 group-hover:text-amber-600 transition-colors leading-tight">{e.titre}</h3>
                        <p className="text-[9px] text-stone-400 font-bold uppercase tracking-widest mb-10">Diffusé le {formatDate(e.date_emission)}</p>
                      </div>
                      <div className="flex items-center justify-between mt-auto pt-6 border-t border-stone-50">
                        <button onClick={() => handlePlay(e, 'emission')} className="flex items-center gap-3 px-6 py-3 bg-stone-900 text-white rounded-2xl text-[9px] font-black uppercase hover:bg-amber-600 transition-all shadow-lg active:scale-95">Écouter</button>
                        <div className="flex items-center gap-4">
                           <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-stone-50 text-stone-500 text-[8px] font-black border border-stone-100"><Eye className="h-2.5 w-2.5 text-amber-500" /> {e.views || 0}</div>
                           <button onClick={(ev) => handleLike(e._id, 'emissions', ev)} className="group/heart active:scale-90 transition-all"><Heart className={`h-4 w-4 ${e.likes > 0 ? 'fill-red-500 text-red-500 scale-110' : 'text-stone-300 group-hover/heart:text-red-400'}`} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {guest.interviews && guest.interviews.length > 0 && (
              <section>
                <div className="flex items-center gap-4 mb-12">
                  <div className="h-12 w-12 rounded-[20px] bg-amber-500 text-white flex items-center justify-center shadow-xl"><Mic2 className="h-6 w-6" /></div>
                  <div><h2 className="text-3xl font-black uppercase tracking-tight italic">Entretiens.</h2><p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mt-1">Archives Sonores</p></div>
                </div>
                <div className="grid gap-4">
                  {guest.interviews.map((iv: any) => (
                    <div key={iv._id} className="group flex items-center justify-between p-6 rounded-[32px] bg-white border border-stone-100 hover:border-amber-300 transition-all cursor-pointer">
                       <div className="flex items-center gap-6">
                          <div className="h-14 w-14 rounded-2xl bg-stone-50 flex items-center justify-center group-hover:bg-amber-50 transition-colors"><Mic2 className="h-6 w-6 text-stone-400" /></div>
                          <div><h4 className="text-base font-black uppercase tracking-tighter text-stone-900 group-hover:text-amber-600 leading-none">Entretien Thématique</h4><p className="text-[10px] text-stone-400 font-black uppercase mt-1">Diffusé le {formatDate(iv.date_interview)}</p></div>
                       </div>
                       <div className="flex items-center gap-8">
                         <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-stone-50 text-stone-500 text-[10px] font-black border border-stone-100"><Eye className="h-3 w-3 text-amber-500" /> {iv.views || 0}</div>
                         <button onClick={() => handlePlay(iv, 'interview')} className="h-14 w-14 flex items-center justify-center bg-stone-900 text-white rounded-[20px] hover:bg-amber-600 shadow-xl active:scale-95 transition-all"><Play className="h-6 w-6 fill-current" /></button>
                       </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
        </div>
      </div>
    </div>
  )
}

import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '~/../convex/_generated/api'
import { Disc, Play, Radio, User, Heart, Mic2 } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/artist/$id')({
  head: ({ data }: any) => ({
    meta: [{ title: `${data?.artist?.nom || 'Artiste'} | RadioChaabi` }],
  }),
  component: ArtistDetailsPage,
})

const fixPath = (p: string) => {
  if (!p) return ""
  if (p.startsWith('http') || p.startsWith('/music/')) return p
  return `/music/${p}`
}

function ArtistDetailsPage() {
  const { id } = Route.useParams()
  const { data } = useSuspenseQuery(convexQuery(api.radio.getArtistDetails, { artistId: id as any }))
  const [playing, setPlaying] = useState<any>(null)

  if (!data) return <div className="p-40 text-center text-white">Chargement...</div>

  const { artist, songs, interviews, emissions } = data

  const playMedia = (item: any, type: string) => {
    setPlaying({ ...item, type })
  }

  return (
    <div className="min-h-screen bg-black text-white pb-40">
      {/* Hero Header */}
      <div className="relative h-[70vh] w-full overflow-hidden">
        <div className="absolute inset-0 bg-[#050505]" />
        <img src={fixPath(artist.image)} className="h-full w-full object-cover opacity-30 blur-2xl scale-110" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        
        <div className="absolute bottom-20 left-0 w-full px-12">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col md:flex-row items-end gap-16">
              <div className="h-80 w-80 flex-shrink-0 overflow-hidden rounded-[60px] border-4 border-white/5 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.5)] bg-neutral-900">
                <img src={fixPath(artist.image)} className="h-full w-full object-cover" alt={artist.nom} />
              </div>
              <div className="flex-1 pb-6">
                <div className="mb-6 flex items-center gap-4">
                  <span className="rounded-full bg-amber-500/10 px-5 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-amber-500 border border-amber-500/20">Maître du Chaabi</span>
                  <div className="flex gap-4 text-neutral-500 text-[10px] font-black uppercase tracking-widest">
                     <span>{artist.views} Auditions</span>
                     <span>{artist.likes} Favoris</span>
                  </div>
                </div>
                <h1 className="text-[120px] font-black tracking-tighter uppercase italic text-white leading-[0.8] mb-4">{artist.nom}</h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-12 pt-32">
        <div className="grid gap-32 lg:grid-cols-3">
          {/* Bio Column */}
          <div className="lg:col-span-1">
            <div className="sticky top-40 space-y-12">
              <div>
                <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500/50 mb-8">Biographie</h2>
                <p className="text-2xl leading-relaxed text-neutral-400 font-medium italic">
                  "{artist.bio || "Le récit de la vie de cet artiste est en cours de recherche dans nos archives historiques."}"
                </p>
              </div>
              <div className="pt-10 border-t border-white/5 flex gap-10">
                 <button className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-white hover:text-amber-500 transition">
                    <Heart className="h-5 w-5" /> Ajouter aux favoris
                 </button>
              </div>
            </div>
          </div>

          {/* Content Column */}
          <div className="lg:col-span-2 space-y-32">
            {/* Discography */}
            <div>
              <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500 mb-16">Discothèque Archives</h2>
              <div className="grid gap-4">
                {songs.map((song: any) => (
                  <div 
                    key={song._id} 
                    onClick={() => playMedia(song, 'song')}
                    className="group cursor-pointer flex items-center gap-10 rounded-[32px] bg-neutral-900/20 p-6 border border-white/5 transition-all duration-500 hover:border-amber-500/30 hover:bg-neutral-900/60"
                  >
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-black relative">
                      <img src={fixPath(song.image)} className="h-full w-full object-cover opacity-60 group-hover:opacity-100 transition" alt={song.titre} />
                      <Play className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-white fill-current opacity-0 group-hover:opacity-100 transition" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-3xl font-black tracking-tight group-hover:text-amber-500 transition-colors uppercase italic">{song.titre}</h3>
                      <p className="text-[10px] font-black uppercase tracking-widest text-neutral-600 mt-2">Enregistrement Studio Original</p>
                    </div>
                    <div className="text-right text-[10px] font-black text-neutral-700 uppercase tracking-widest px-8 opacity-0 group-hover:opacity-100 transition">
                       {song.views} Lectures
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interviews */}
            {interviews.length > 0 && (
              <div>
                <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500 mb-16">Entretiens & Confidences</h2>
                <div className="grid gap-8 sm:grid-cols-2">
                  {interviews.map((iv: any) => (
                    <div key={iv._id} className="group rounded-[48px] bg-neutral-900/30 p-10 border border-white/5 flex flex-col h-full hover:border-white/10 transition-all">
                      <Mic2 className="h-8 w-8 text-amber-500 mb-10" />
                      <h3 className="text-2xl font-black mb-10 flex-1 uppercase italic tracking-tighter">Entretien avec {artist.nom}</h3>
                      <div className="flex items-center justify-between mt-auto pt-10 border-t border-white/5">
                        <span className="text-[10px] font-black uppercase tracking-widest text-neutral-600">{iv.date_interview}</span>
                        <button 
                          onClick={() => playMedia(iv, 'interview')}
                          className="h-14 w-14 rounded-2xl bg-white text-black flex items-center justify-center hover:bg-amber-500 transition-colors shadow-xl"
                          type="button"
                        >
                          <Play className="h-5 w-5 fill-current" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Local Player */}
      {playing && (
        <div className="fixed bottom-0 left-0 right-0 z-[60] p-8 animate-in slide-in-from-bottom duration-700">
          <div className="mx-auto max-w-5xl bg-neutral-900/90 backdrop-blur-3xl border border-white/10 rounded-[40px] p-5 flex items-center gap-8 shadow-2xl">
            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-black">
              <img src={fixPath(playing.image || artist.image)} className="h-full w-full object-cover" alt="" />
            </div>
            <div className="flex-1 min-w-0">
               <h4 className="text-lg font-black truncate uppercase tracking-tighter text-white">{playing.titre || artist.nom}</h4>
               <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{artist.nom}</p>
            </div>
            <div className="flex-[2]">
               <audio autoPlay controls src={fixPath(playing.audio)} className="w-full h-10 opacity-30 invert" />
            </div>
            <button onClick={() => setPlaying(null)} className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-white" type="button">
              <Disc className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

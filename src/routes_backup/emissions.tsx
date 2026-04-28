import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '~/../convex/_generated/api'
import { Play, Disc, User, X, Clock, Calendar } from 'lucide-react'
import { useState } from 'react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export const Route = createFileRoute('/emissions')({
  component: EmissionsPage,
})

const fixPath = (p: string) => {
  if (!p) return ""
  if (p.startsWith('http') || p.startsWith('/music/')) return p
  return `/music/${p}`
}

function EmissionsPage() {
  const { data: emissionsData } = useSuspenseQuery(convexQuery(api.radio.listEmissionsPaginated, { 
    paginationOpts: { numItems: 50, cursor: null } 
  }))
  const [playing, setPlaying] = useState<any>(null)

  const emissions = emissionsData.page

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-24">
           <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500 mb-6">Programmes Radio</h2>
           <h1 className="text-7xl font-black tracking-tighter uppercase italic leading-none">Archives Sonores.</h1>
        </div>

        <div className="grid gap-10">
          {emissions.map((em: any) => (
            <div 
              key={em._id} 
              className="group relative flex flex-col lg:flex-row items-center gap-12 rounded-[56px] bg-neutral-900/20 p-10 border border-white/5 hover:border-amber-500/20 transition-all duration-700"
            >
              <div className="h-80 w-full lg:w-80 flex-shrink-0 overflow-hidden rounded-[40px] relative border border-white/10">
                <img src={fixPath(em.image)} className="h-full w-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 scale-110 group-hover:scale-100" alt={em.titre} />
                <button 
                  onClick={() => setPlaying(em)}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-500 backdrop-blur-sm"
                >
                  <div className="h-20 w-20 rounded-full bg-amber-500 flex items-center justify-center text-black shadow-2xl scale-75 group-hover:scale-100 transition-transform">
                     <Play className="h-8 w-8 fill-current" />
                  </div>
                </button>
              </div>

              <div className="flex-1 space-y-6">
                <div className="flex items-center gap-6">
                   <span className="bg-amber-500 text-black text-[10px] font-black uppercase px-4 py-1.5 rounded-full tracking-widest">Épisode #{em.numero_emission}</span>
                   <div className="flex items-center gap-2 text-[10px] font-black text-neutral-600 uppercase tracking-widest">
                      <Calendar className="h-3 w-3" />
                      {em.date_emission || "Date inconnue"}
                   </div>
                </div>

                <h3 className="text-5xl font-black tracking-tighter uppercase italic group-hover:text-amber-500 transition-colors leading-tight">{em.titre}</h3>
                <p className="text-xl text-neutral-400 leading-relaxed font-medium line-clamp-3 italic">"{em.description}"</p>

                <div className="pt-6 flex flex-wrap gap-4">
                  {em.guests?.map((guest: any, idx: number) => (
                    <Link 
                      key={idx}
                      to={guest.type === 'internal' ? "/artist.$id" : "/guest.$id"}
                      params={{ id: guest._id }}
                      className="inline-flex items-center gap-3 bg-white/5 border border-white/5 px-6 py-3 rounded-2xl hover:bg-amber-500 hover:text-black transition-all group/guest shadow-xl"
                    >
                      {guest.image ? (
                        <img src={fixPath(guest.image)} className="h-6 w-6 rounded-full object-cover grayscale group-hover/guest:grayscale-0" alt="" />
                      ) : (
                        <User className="h-4 w-4" />
                      )}
                      <span className="text-[10px] font-black uppercase tracking-widest">{guest.nom}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Global Player */}
      {playing && (
        <div className="fixed bottom-0 left-0 right-0 z-[60] p-8 animate-in slide-in-from-bottom duration-700">
          <div className="mx-auto max-w-5xl bg-neutral-900/90 backdrop-blur-3xl border border-white/10 rounded-[40px] p-5 flex items-center gap-8 shadow-2xl">
            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-black">
              <img src={fixPath(playing.image)} className="h-full w-full object-cover" alt="" />
            </div>
            <div className="flex-1 min-w-0">
               <h4 className="text-lg font-black truncate uppercase tracking-tighter text-white">{playing.titre}</h4>
               <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Épisode #{playing.numero_emission}</p>
            </div>
            <div className="flex-[2]">
               <audio autoPlay controls src={fixPath(playing.audio)} className="w-full h-10 opacity-30 invert" />
            </div>
            <button onClick={() => setPlaying(null)} className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-white hover:bg-white/10 transition" type="button">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

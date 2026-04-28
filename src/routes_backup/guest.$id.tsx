import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '~/../convex/_generated/api'
import { Disc, Play, User, X } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/guest/$id')({
  head: ({ data }: any) => ({
    meta: [{ title: `${data?.nom || 'Invité'} | RadioChaabi` }],
  }),
  component: GuestDetailsPage,
})

const fixPath = (p: string) => {
  if (!p) return ''
  if (p.startsWith('http') || p.startsWith('/music/')) return p
  return `/music/${p}`
}

function GuestDetailsPage() {
  const { id } = Route.useParams()
  const { data } = useSuspenseQuery(convexQuery(api.radio.getExternalGuestDetails, { inviteId: id as any }))
  const [playing, setPlaying] = useState<any>(null)

  if (!data) return <div className="p-40 text-center text-white">Invité non trouvé.</div>

  const { nom, image, bio, type, emissions } = data

  return (
    <div className="min-h-screen bg-black text-white pb-40">
      <div className="relative h-[60vh] w-full overflow-hidden">
        <div className="absolute inset-0 bg-[#050505]" />
        {image && <img src={fixPath(image)} className="h-full w-full object-cover opacity-30 blur-2xl scale-110" alt="" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        
        <div className="absolute bottom-20 left-0 w-full px-12">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col md:flex-row items-end gap-16">
              <div className="h-80 w-80 flex-shrink-0 overflow-hidden rounded-[60px] border-4 border-white/5 shadow-2xl bg-neutral-900 flex items-center justify-center">
                {image ? (
                  <img src={fixPath(image)} className="h-full w-full object-cover" alt={nom} />
                ) : (
                  <User className="h-32 w-32 text-neutral-700" />
                )}
              </div>
              <div className="flex-1 pb-6">
                <div className="mb-6 flex items-center gap-4">
                  <span className="rounded-full bg-amber-500/10 px-5 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-amber-500 border border-amber-500/30">
                    {type || 'Invité Spécial'}
                  </span>
                </div>
                <h1 className="text-[120px] font-black tracking-tighter uppercase italic text-white leading-[0.8] mb-4">{nom}</h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-12 pt-32">
        <div className="grid gap-32 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <div className="sticky top-40 space-y-12">
              <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500/50">Profil de l'invité</h2>
              <p className="text-2xl leading-relaxed text-neutral-400 font-medium italic">
                "{bio || "Aucune biographie disponible pour cet invité."}"
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-32">
            <div>
              <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500 mb-16">Participations Radio</h2>
              <div className="grid gap-6">
                {emissions.map((em: any) => (
                  <div 
                    key={em._id} 
                    className="group flex items-center gap-10 rounded-[48px] bg-neutral-900/20 p-10 border border-white/5 transition-all duration-500 hover:border-amber-500/20 hover:bg-neutral-900/40"
                  >
                    <div className="flex-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-4 block">Episode #{em.numero_emission}</span>
                      <h3 className="text-4xl font-black tracking-tighter uppercase italic group-hover:text-amber-500 transition-colors leading-none">{em.titre}</h3>
                      <p className="text-neutral-500 text-lg mt-6 line-clamp-2 leading-relaxed font-medium italic">"{em.description}"</p>
                    </div>
                    <button 
                      onClick={() => setPlaying(em)}
                      className="h-20 w-20 rounded-[24px] bg-white flex items-center justify-center text-black hover:bg-amber-500 transition-all shadow-2xl active:scale-95" 
                      type="button"
                    >
                      <Play className="h-8 w-8 fill-current" />
                    </button>
                  </div>
                ))}
                {emissions.length === 0 && <p className="text-neutral-600 italic">Aucune émission répertoriée.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {playing && (
        <div className="fixed bottom-0 left-0 right-0 z-[60] p-8 animate-in slide-in-from-bottom duration-700">
          <div className="mx-auto max-w-5xl bg-neutral-900/90 backdrop-blur-3xl border border-white/10 rounded-[40px] p-5 flex items-center gap-8 shadow-2xl">
            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-black">
              <img src={fixPath(playing.image)} className="h-full w-full object-cover" alt="" />
            </div>
            <div className="flex-1 min-w-0 text-white">
               <h4 className="text-lg font-black truncate uppercase tracking-tighter text-white">{playing.titre}</h4>
               <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Archive Radio</p>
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

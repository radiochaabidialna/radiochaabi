import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '~/../convex/_generated/api'
import { Mic2, Play, Disc, X } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/interviews')({
  component: InterviewsPage,
})

const fixPath = (p: string) => {
  if (!p) return ""
  if (p.startsWith('http') || p.startsWith('/music/')) return p
  return `/music/${p}`
}

function InterviewsPage() {
  const { data: interviewsData } = useSuspenseQuery(convexQuery(api.radio.listInterviewsPaginated, { 
    paginationOpts: { numItems: 50, cursor: null } 
  }))
  const [playing, setPlaying] = useState<any>(null)

  const interviews = interviewsData.page

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-24 text-center lg:text-left">
           <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500 mb-6">Confidences de Maîtres</h2>
           <h1 className="text-7xl font-black tracking-tighter uppercase italic leading-none">Interviews.</h1>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {interviews.map((iv: any) => (
            <div key={iv._id} className="group relative overflow-hidden rounded-[56px] bg-neutral-900/20 border border-white/5 p-12 transition-all duration-500 hover:border-amber-500/20 hover:bg-neutral-900/40">
               <Mic2 className="h-10 w-10 text-amber-500 mb-12 opacity-50 group-hover:opacity-100 transition-opacity" />
               <h3 className="text-3xl font-black tracking-tight uppercase italic mb-12 leading-tight">Entretien avec <br /><span className="text-amber-500">{iv.artiste_nom}</span></h3>
               
               <div className="flex items-center justify-between mt-auto pt-10 border-t border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-neutral-600">{iv.date_interview || 'Archive Historique'}</span>
                  <button 
                    onClick={() => setPlaying(iv)}
                    className="h-16 w-16 rounded-[24px] bg-white text-black flex items-center justify-center hover:bg-amber-500 transition-all shadow-2xl active:scale-95"
                  >
                     <Play className="h-6 w-6 fill-current" />
                  </button>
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
               <h4 className="text-lg font-black truncate uppercase tracking-tighter text-white">{playing.artiste_nom}</h4>
               <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Interview Exclusive</p>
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

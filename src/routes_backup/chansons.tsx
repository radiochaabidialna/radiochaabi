import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '~/../convex/_generated/api'
import { Play, Heart, Music, Search, Disc, X } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/chansons')({
  component: ChansonsPage,
})

const fixPath = (p: string) => {
  if (!p) return ""
  if (p.startsWith('http') || p.startsWith('/music/')) return p
  return `/music/${p}`
}

function ChansonsPage() {
  const [search, setSearch] = useState("")
  const { data: songsData } = useSuspenseQuery(convexQuery(api.radio.listSongsPaginated, { 
    paginationOpts: { numItems: 100, cursor: null } 
  }))
  const [playing, setPlaying] = useState<any>(null)

  const songs = songsData.page.filter((s: any) => s.titre.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-20">
           <div>
              <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500 mb-6">Discothèque Archives</h2>
              <h1 className="text-7xl font-black tracking-tighter uppercase italic leading-none">Le Répertoire.</h1>
           </div>
           <div className="relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-600 group-focus-within:text-amber-500 transition-colors" />
              <input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Chercher un titre..."
                className="w-full md:w-96 rounded-full bg-neutral-900/50 border border-white/5 py-5 pl-16 pr-8 text-sm font-bold focus:border-amber-500/50 outline-none transition-all"
              />
           </div>
        </div>

        <div className="grid gap-4">
          {songs.map((song: any) => (
            <div 
              key={song._id} 
              onClick={() => setPlaying(song)}
              className="group cursor-pointer flex items-center gap-10 rounded-[32px] bg-neutral-900/10 p-6 border border-white/5 hover:border-amber-500/20 hover:bg-neutral-900/40 transition-all duration-500"
            >
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl relative">
                <img src={fixPath(song.image)} className="h-full w-full object-cover opacity-60 group-hover:opacity-100 transition" alt={song.titre} />
                <Play className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-white fill-current opacity-0 group-hover:opacity-100 transition" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-2xl font-black truncate tracking-tight group-hover:text-amber-500 transition-colors uppercase italic">{song.titre}</h4>
                <p className="text-[10px] font-black uppercase tracking-widest text-neutral-600 mt-2">{song.artist_name}</p>
              </div>
              <div className="flex items-center gap-10 px-8">
                 <div className="text-right hidden sm:block">
                    <div className="text-white text-[10px] font-black uppercase mb-1">{song.views}</div>
                    <div className="text-neutral-700 text-[9px] font-black uppercase">Lectures</div>
                 </div>
                 <Heart className="h-5 w-5 text-neutral-800 hover:text-red-500 transition" />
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
               <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{playing.artist_name}</p>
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

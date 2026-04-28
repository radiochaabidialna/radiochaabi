import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '~/../convex/_generated/api'
import { User, ChevronRight, Search } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/artistes')({
  component: ArtistesPage,
})

const fixPath = (p: string) => {
  if (!p) return ""
  if (p.startsWith('http') || p.startsWith('/music/')) return p
  return `/music/${p}`
}

function ArtistesPage() {
  const [search, setSearch] = useState("")
  const { data } = useSuspenseQuery(convexQuery(api.radio.listAll, { table: "artistes" }))

  const filtered = data.filter((a: any) => a.nom.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-20">
           <div>
              <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500 mb-6">Archives Musicales</h2>
              <h1 className="text-7xl font-black tracking-tighter uppercase italic leading-none">Les Maîtres.</h1>
           </div>
           <div className="relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-600 group-focus-within:text-amber-500 transition-colors" />
              <input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un maître..."
                className="w-full md:w-96 rounded-full bg-neutral-900/50 border border-white/5 py-5 pl-16 pr-8 text-sm font-bold focus:border-amber-500/50 outline-none transition-all focus:bg-neutral-900"
              />
           </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((artist: any) => (
            <Link 
              key={artist._id} 
              to="/artist.$id" 
              params={{ id: artist._id }}
              className="group"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-[48px] border border-white/5 bg-neutral-900 transition-all duration-700 group-hover:-translate-y-3 group-hover:border-amber-500/30 group-hover:shadow-[0_40px_80px_-20px_rgba(245,158,11,0.15)]">
                <img src={fixPath(artist.image)} className="h-full w-full object-cover opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-1000 scale-110 group-hover:scale-100" alt={artist.nom} />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                <div className="absolute bottom-10 left-10 right-10">
                   <h3 className="text-4xl font-black uppercase italic tracking-tighter text-white group-hover:text-amber-500 transition-colors leading-none">{artist.nom}</h3>
                   <div className="mt-6 h-px w-0 bg-amber-500 group-hover:w-full transition-all duration-700" />
                   <div className="mt-6 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">{artist.views} Lectures</span>
                      <ChevronRight className="h-5 w-5 text-amber-500" />
                   </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
           <div className="py-40 text-center">
              <p className="text-2xl font-black uppercase italic text-neutral-800 tracking-tighter">Aucun artiste ne correspond à votre recherche</p>
           </div>
        )}
      </div>
    </div>
  )
}

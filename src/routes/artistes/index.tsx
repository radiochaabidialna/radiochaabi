import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import { User, ChevronRight, Search, PlusCircle, Heart, Eye, Loader2 } from 'lucide-react'
import { useState, useMemo } from 'react'
import { Pagination } from '~/components/Pagination'

export const Route = createFileRoute('/artistes/')({
  component: ArtistesPage,
})

const fixPath = (p: string) => {
  if (!p) return ""
  if (p.startsWith('http') || p.startsWith('/music/') || p.startsWith('data:')) return p
  return `/music/${p}`
}

function SafeImage({ src, className, alt }: { src: string, className?: string, alt?: string }) {
  const storageUrl = useQuery(api.radio.getFileUrl, 
    (!src || src.startsWith('http') || src.startsWith('/') || src.includes('.')) ? "skip" as any : { storageId: src as any }
  );
  const finalSrc = storageUrl || fixPath(src);
  return <img src={finalSrc} className={className} alt={alt} />;
}

function ArtistesPage() {
  const [search, setSearch] = useState("")
  const [cursor, setCursor] = useState<string | null>(null)
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([])
  
  // Base paginated data - 8 items per page
  const { data: artistsData } = useSuspenseQuery(convexQuery(api.radio.listArtistesPaginated, { 
    paginationOpts: { numItems: 8, cursor } 
  }))

  // Server-side search results
  const searchResults = useQuery(api.radio.searchArtistes, search.length >= 2 ? { query: search } : "skip" as any);

  const incView = useMutation(api.radio.incrementView)
  const toggleLike = useMutation(api.radio.toggleLike)

  // Use search results if searching, otherwise use paginated list
  const displayArtists = useMemo(() => {
    if (search.length >= 2) {
      return searchResults || [];
    }
    return artistsData?.page || [];
  }, [search, searchResults, artistsData?.page]);

  const handleInteraction = (id: any) => {
    incView({ table: "artistes", id })
  }

  const handleLike = (e: React.MouseEvent, id: any) => {
    e.preventDefault()
    e.stopPropagation()
    toggleLike({ table: "artistes", id })
  }

  const handleNextPage = () => {
    if (artistsData.continueCursor) {
      setCursorHistory([...cursorHistory, cursor])
      setCursor(artistsData.continueCursor)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handlePreviousPage = () => {
    const prevCursor = cursorHistory[cursorHistory.length - 1]
    setCursor(prevCursor)
    setCursorHistory(cursorHistory.slice(0, -1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pt-24 md:pt-40 pb-20 px-4 md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
           <div>
              <h2 className="text-[9px] font-black uppercase tracking-[0.4em] text-amber-600 mb-2 italic">Archives Vivantes</h2>
              <h1 className="text-3xl md:text-4xl font-black tracking-tighter uppercase text-stone-900 leading-none italic">Artistes.</h1>
           </div>
           <div className="relative group w-full md:w-auto">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 group-focus-within:text-amber-600 transition-colors" />
              <input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Chercher un maître..."
                className="w-full md:w-80 h-14 rounded-2xl bg-white border border-stone-200 pl-12 pr-6 text-sm font-bold focus:border-amber-400 outline-none transition-all shadow-sm"
              />
              {search.length >= 2 && searchResults === undefined && (
                <Loader2 className="absolute right-5 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500 animate-spin" />
              )}
           </div>
        </div>

        <div className="grid gap-10 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {displayArtists.length === 0 && search.length >= 2 && searchResults !== undefined ? (
            <div className="col-span-full py-20 text-center">
              <p className="text-stone-300 font-black uppercase text-xs tracking-widest italic">Aucun artiste trouvé pour "{search}"</p>
            </div>
          ) : displayArtists.map((artist: any) => (
            <div key={artist._id} className="group flex flex-col bg-white rounded-[48px] p-6 border border-stone-100 hover:border-amber-300 transition-all duration-500">
              <div className="flex items-center justify-between mb-4 px-2">
                 <span className="text-[8px] font-black text-amber-600 uppercase tracking-[0.3em] bg-amber-50 px-3 py-1 rounded-full border border-amber-100 italic">Artiste</span>
                 <div className="flex items-center gap-2 text-stone-300">
                    <Eye className="h-3 w-3 text-stone-200" /> <span className="text-[10px] font-black">{artist.views || 0}</span>
                 </div>
              </div>
              <Link 
                to="/artistes/$id" 
                params={{ id: artist._id }}
                onClick={() => handleInteraction(artist._id)}
                className="relative aspect-[4/5] overflow-hidden rounded-[32px] border border-stone-100 bg-white transition-all duration-500 block mb-6"
              >
                <SafeImage src={artist.image} className="h-full w-full object-fill transition-all duration-1000 group-hover:scale-110" alt={artist.nom} />
                <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[1px]" />
              </Link>
              
              <div className="px-2">
                <Link to="/artistes/$id" params={{ id: artist._id }} onClick={() => handleInteraction(artist._id)}>
                  <h3 className="text-xl font-black uppercase italic tracking-tighter text-stone-900 group-hover:text-amber-600 transition-colors leading-tight mb-4">{artist.nom}</h3>
                </Link>
                <div className="flex items-center justify-between pt-4 border-t border-stone-50">
                   <button 
                     onClick={(e) => handleLike(e, artist._id)}
                     className="flex items-center gap-2 group/like"
                   >
                     <Heart className={`h-4 w-4 transition-all ${artist.likes > 0 ? 'fill-red-500 text-red-500 scale-110' : 'text-stone-200 group-hover/like:text-red-400'}`} />
                     <span className="text-[10px] font-black text-stone-300">{artist.likes || 0}</span>
                   </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {search.length < 2 && (
          <Pagination 
            currentPage={cursorHistory.length}
            canPreviousPage={cursorHistory.length > 0}
            canNextPage={!artistsData.isDone}
            onNextPage={handleNextPage}
            onPreviousPage={handlePreviousPage}
          />
        )}
      </div>
    </div>
  )
}

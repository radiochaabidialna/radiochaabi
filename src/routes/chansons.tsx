import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Play, Heart, Music, Search, Disc, X, PlusCircle, Eye, Calendar } from 'lucide-react'
import { useState, useMemo } from 'react'
import { playTrack } from './__root'
import { Pagination } from '~/components/Pagination'

export const Route = createFileRoute('/chansons')({
  component: ChansonsPage,
})

const fixPath = (p: string) => {
  if (!p) return ""
  if (p.startsWith('http') || p.startsWith('/music/') || p.startsWith('data:')) return p
  if (!p.includes('.') && p.length > 15) return p;
  return `/music/${p}`
}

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

function ChansonsPage() {
  const [search, setSearch] = useState("")
  const [cursor, setCursor] = useState<string | null>(null)
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([])
  
  const { data: songsData } = useSuspenseQuery(convexQuery(api.radio.listSongsPaginated, { 
    paginationOpts: { numItems: 8, cursor } 
  }))

  const incView = useMutation(api.radio.incrementView)
  const toggleLike = useMutation(api.radio.toggleLike)

  const songs = useMemo(() => {
    return (songsData.page || []).filter((s: any) => (s.titre || "").toLowerCase().includes(search.toLowerCase()))
  }, [songsData.page, search])

  const handlePlay = (song: any) => {
    playTrack(song)
    incView({ table: "chansons", id: song._id })
  }

  const handleLike = (e: React.MouseEvent, id: any) => {
    e.preventDefault()
    e.stopPropagation()
    toggleLike({ table: "chansons", id })
  }

  const handleNextPage = () => {
    if (songsData.continueCursor) {
      setCursorHistory([...cursorHistory, cursor])
      setCursor(songsData.continueCursor)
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
              <h2 className="text-[9px] font-black uppercase tracking-[0.4em] text-amber-600 mb-2 italic">Archives Sonores</h2>
              <h1 className="text-3xl md:text-4xl font-black tracking-tighter uppercase text-stone-900 leading-none italic">Chansons.</h1>
           </div>
           <div className="relative group w-full md:w-auto">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 group-focus-within:text-amber-600 transition-colors" />
              <input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un titre..."
                className="w-full md:w-80 h-14 rounded-2xl bg-white border border-stone-200 pl-12 pr-6 text-sm font-bold focus:border-amber-400 outline-none transition-all shadow-sm"
              />
           </div>
        </div>

        <div className="grid gap-8 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
          {songs.map((song: any) => (
            <div 
              key={song._id} 
              onClick={() => handlePlay(song)}
              className="group cursor-pointer relative flex flex-col rounded-[48px] bg-white p-5 border border-stone-100 hover:border-amber-300 hover:shadow-2xl hover:shadow-stone-200/50 transition-all duration-500"
            >
              <div className="flex items-center justify-between mb-4 px-2">
                 <div className="h-7 px-3 rounded-full bg-stone-100 text-stone-500 text-[8px] font-black uppercase flex items-center gap-2">
                   <Eye className="h-3 w-3 text-amber-500" /> {song.views || 0}
                 </div>
              </div>
              <div className="aspect-square relative overflow-hidden rounded-[32px] bg-stone-50 border border-stone-50">
                <SafeImage src={song.image} className="h-full w-full object-fill transition-all duration-1000 group-hover:scale-110" alt={song.titre} />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all bg-stone-900/40 backdrop-blur-sm">
                   <div className="h-14 w-14 rounded-full bg-white flex items-center justify-center text-stone-900 shadow-2xl transform scale-75 group-hover:scale-100 transition-all">
                      <Play className="h-6 w-6 fill-current" />
                   </div>
                </div>
              </div>
              <div className="flex-1 mt-6 px-1">
                <h4 className="text-base font-black truncate tracking-tighter text-stone-900 group-hover:text-amber-600 transition-colors uppercase leading-tight italic">{song.titre}</h4>
                <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest mt-2">{song.artist_name}</p>
                
                <div className="mt-6 pt-4 border-t border-stone-50 flex items-center justify-between">
                   <div className="flex items-center gap-2 text-stone-300">
                      <Calendar className="h-3.5 w-3.5" />
                      <span className="text-[8px] font-black uppercase">{formatDate(song.created_at)}</span>
                   </div>
                   <button 
                     onClick={(e) => handleLike(e, song._id)}
                     className="flex items-center gap-2 group/like"
                   >
                     <Heart className={`h-4 w-4 transition-all ${song.likes > 0 ? 'fill-red-500 text-red-500 scale-110' : 'text-stone-200 group-hover/like:text-red-400'}`} />
                     <span className="text-[10px] font-black text-stone-300">{song.likes || 0}</span>
                   </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Pagination 
          currentPage={cursorHistory.length}
          canPreviousPage={cursorHistory.length > 0}
          canNextPage={!songsData.isDone}
          onNextPage={handleNextPage}
          onPreviousPage={handlePreviousPage}
        />
      </div>
    </div>
  )
}

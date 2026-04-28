import {
  Outlet,
  createRootRouteWithContext,
  Link,
  HeadContent,
  Scripts,
  useNavigate
} from '@tanstack/react-router'
import * as React from 'react'
import { Play, Disc, X, Volume2, Menu, LayoutGrid, Radio as RadioIcon, Heart, Music, Search, Loader2, User, ChevronRight, Twitter, Facebook, Instagram } from 'lucide-react'

import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { QueryClient } from '@tanstack/react-query'

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  component: RootComponent,
})

// Global Player State
let globalSetPlaying: (track: any) => void = () => {}

export const playTrack = (track: any) => {
  globalSetPlaying(track)
}

function GlobalSearch({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [query, setQuery] = React.useState('')
  const results = useQuery(api.radio.globalSearch, query.length >= 2 ? { query } : "skip" as any)
  const navigate = useNavigate()
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSelect = (type: 'artist' | 'song', id: string) => {
    onClose()
    if (type === 'artist') navigate({ to: '/artistes/$id', params: { id } as any })
  }

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-stone-900/95 backdrop-blur-2xl animate-in fade-in duration-300">
      <div className="p-6 flex justify-end">
        <button onClick={onClose} className="h-14 w-14 rounded-2xl bg-white/10 text-white flex items-center justify-center hover:bg-amber-600 transition-all">
          <X className="h-6 w-6" />
        </button>
      </div>
      
      <div className="flex-1 flex flex-col items-center pt-20 px-6 max-w-4xl mx-auto w-full">
        <div className="relative w-full group">
          <Search className="absolute left-8 top-1/2 -translate-y-1/2 h-8 w-8 text-stone-500 group-focus-within:text-amber-500 transition-all" />
          <input 
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher (⌘K)..."
            className="w-full h-24 bg-white/5 border-b-2 border-white/10 text-3xl md:text-5xl font-black text-white pl-24 pr-12 outline-none focus:border-amber-500 transition-all placeholder:text-stone-700 italic uppercase tracking-tighter"
          />
          {query.length >= 2 && results === undefined && (
            <Loader2 className="absolute right-8 top-1/2 -translate-y-1/2 h-8 w-8 text-amber-500 animate-spin" />
          )}
        </div>

        <div className="w-full mt-16 grid md:grid-cols-2 gap-12 overflow-y-auto no-scrollbar pb-20">
          <div className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.5em] text-amber-500/50">Artistes ({results?.artists?.length || 0})</h3>
            <div className="space-y-2">
              {results?.artists?.map((a: any) => (
                <button key={a._id} onClick={() => handleSelect('artist', a._id)} className="w-full flex items-center gap-4 p-4 rounded-3xl hover:bg-white/10 transition-all group text-left">
                   <div className="h-12 w-12 rounded-2xl bg-stone-800 overflow-hidden">
                      <img src={a.image.startsWith('http') ? a.image : `/music/${a.image}`} className="h-full w-full object-cover group-hover:scale-110 transition-transform" alt="" />
                   </div>
                   <div className="flex-1"><p className="text-white font-black uppercase italic tracking-tight">{a.nom}</p><p className="text-[8px] font-bold text-stone-500 uppercase tracking-widest mt-1">Patrimoine National</p></div>
                   <ChevronRight className="h-4 w-4 text-stone-700 group-hover:text-amber-500 transition-colors" />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.5em] text-amber-500/50">Chansons ({results?.songs?.length || 0})</h3>
            <div className="space-y-2">
              {results?.songs?.map((s: any) => (
                <button key={s._id} onClick={() => { playTrack(s); onClose(); }} className="w-full flex items-center gap-4 p-4 rounded-3xl hover:bg-white/10 transition-all group text-left">
                   <div className="h-12 w-12 rounded-2xl bg-stone-800 flex items-center justify-center"><Play className="h-5 w-5 text-amber-500 fill-current" /></div>
                   <div className="flex-1 min-w-0"><p className="text-white font-black uppercase italic tracking-tight truncate">{s.titre}</p><p className="text-[8px] font-bold text-stone-500 uppercase tracking-widest mt-1">{s.artist_name}</p></div>
                   <Music className="h-4 w-4 text-stone-700" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function LivePresenceBar() {
  const presence = useQuery(api.radio.getLivePresence);
  if (!presence || presence.length === 0) return null;
  return (
    <div className="bg-stone-900 text-white py-1.5 px-6 flex items-center justify-center gap-4 overflow-hidden shadow-xl w-full border-b border-white/5">
      <div className="flex items-center gap-2 whitespace-nowrap">
        <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-amber-500">Live :</span>
      </div>
      <div className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth">
        {presence.map((p, i) => (
          <div key={i} className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-full whitespace-nowrap border border-white/5 hover:bg-white/10 transition-colors">
            <span className="text-[9px] font-bold italic tracking-tight opacity-80">"{p.title}"</span>
            {p.count > 1 && <span className="bg-amber-600 text-white px-1.5 rounded-sm text-[7px] font-black tabular-nums">x{p.count}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function RootComponent() {
  const [playing, setPlaying] = React.useState<any>(null)
  const [isMenuOpen, setIsMenuOpen] = React.useState(false)
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const updatePresence = useMutation(api.radio.updatePresence);
  const clearPresence = useMutation(api.radio.clearPresence);
  const [sessionId] = React.useState(() => Math.random().toString(36).substring(7));

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const getPresenceTitle = (track: any) => {
    if (track.numero_emission) {
      const guestNames = track.guests?.map((g: any) => g.nom).join(", ");
      return `Émission n° ${track.numero_emission}${guestNames ? ` (Invité : ${guestNames})` : ""}`;
    }
    if (track.titre && !track.numero_emission) {
      return `Chanson : ${track.titre}${track.artist_name ? ` - ${track.artist_name}` : ""}`;
    }
    if (track.artiste_nom) return `Interview : ${track.artiste_nom}`;
    return track.titre || track.artiste_nom || "Audio";
  };

  const getPresenceTable = (track: any) => {
    if (track.numero_emission) return 'emissions';
    if (track.titre) return 'chansons';
    if (track.artiste_nom) return 'interviews';
    return 'audio';
  };

  React.useEffect(() => {
    globalSetPlaying = (track: any) => {
      setPlaying(track);
      if (track) {
        updatePresence({ id: track._id, table: getPresenceTable(track), title: getPresenceTitle(track), userId: sessionId });
      } else {
        clearPresence({ userId: sessionId });
      }
    };
  }, [updatePresence, clearPresence, sessionId]);

  React.useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      updatePresence({ id: playing._id, table: getPresenceTable(playing), title: getPresenceTitle(playing), userId: sessionId });
    }, 150000);
    return () => clearInterval(interval);
  }, [playing, updatePresence, sessionId]);

  const fixPath = (p: string) => {
    if (!p) return ""
    if (p.startsWith('http') || p.startsWith('/music/')) return p
    return `/music/${p}`
  }

  return (
    <html lang="fr">
      <head>
        <HeadContent />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>RadioChaabi | Patrimoine Musical Algérien</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes eq { 0% { height: 10%; } 50% { height: 100%; } 100% { height: 10%; } }
          @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
          .eq-bar { animation: eq 1s ease-in-out infinite; }
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}} />
      </head>
      <body className="bg-[#FAF9F6] text-stone-900 m-0 p-0 selection:bg-amber-100 font-sans overflow-x-hidden">
        <div className="fixed top-0 left-0 right-0 z-[100] pointer-events-none">
          <LivePresenceBar />
        </div>
        <Navbar isOpen={isMenuOpen} setIsOpen={setIsMenuOpen} onOpenSearch={() => setIsSearchOpen(true)} />
        <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
        <div className="min-h-screen">
          <Outlet />
        </div>
        
        {playing && (
          <div className="fixed bottom-0 left-0 right-0 z-[100] p-4 md:p-8 animate-in slide-in-from-bottom duration-700">
            <div className="mx-auto max-w-5xl bg-stone-900/95 backdrop-blur-3xl border border-white/10 rounded-[32px] p-4 md:p-5 flex items-center gap-4 md:gap-8 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)]">
              <div className="h-16 w-16 md:h-20 md:w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-stone-800 relative group shadow-2xl">
                <img src={fixPath(playing.image)} className="h-full w-full object-cover animate-[spin_10s_linear_infinite]" alt="" />
                <div className="absolute inset-0 bg-stone-900/20" />
                <div className="absolute inset-0 flex items-center justify-center"><div className="h-4 w-4 rounded-full bg-stone-900 border-2 border-white/20" /></div>
              </div>
              <div className="flex-1 min-w-0">
                 <h4 className="text-sm md:text-lg font-black truncate uppercase tracking-tighter text-white leading-tight mb-1 italic">
                   {playing.numero_emission ? `Émission n°${playing.numero_emission} : ${playing.titre || 'Archive'}` : (playing.titre || playing.artiste_nom)}
                 </h4>
                 <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-2">
                   <Music className="h-3 w-3" /> 
                   {playing.numero_emission 
                     ? (playing.guests && playing.guests.length > 0 ? `Invité : ${playing.guests.map((g: any) => g.nom).join(', ')}` : "Radio Archives")
                     : (playing.artist_name || playing.artiste_nom || "RadioChaabi")}
                 </p>
              </div>
              <div className="hidden sm:flex flex-[2] items-center gap-6">
                 <audio autoPlay controls src={fixPath(playing.audio)} className="w-full h-10 invert brightness-100 contrast-125 grayscale" onEnded={() => playTrack(null)} />
              </div>
              <button onClick={() => playTrack(null)} className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/20 transition-all active:scale-90" type="button"><X className="h-6 w-6" /></button>
            </div>
          </div>
        )}
        <Footer />
        <Scripts />
      </body>
    </html>
  )
}

function Navbar({ isOpen, setIsOpen, onOpenSearch }: { isOpen: boolean, setIsOpen: (v: boolean) => void, onOpenSearch: () => void }) {
  const navLinks = [
    { to: "/artistes", label: "Artistes" },
    { to: "/chansons", label: "Chansons" },
    { to: "/emissions", label: "Émissions" },
    { to: "/interviews", label: "Interviews" },
    { to: "/bouqalla", label: "Bouqalla" },
    { to: "/dedicaces", label: "Dédicaces" },
    { to: "/commentaires", label: "Livre d'or" },
    { to: "/contact", label: "Contact" },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
       <div className="px-6 md:px-12 py-4 md:py-8 flex items-center justify-between">
         <Link to="/" className="pointer-events-auto no-underline text-inherit group">
           <h1 className="text-xl md:text-2xl font-black italic uppercase tracking-tighter m-0 flex items-center gap-3">
             <div className="h-10 w-10 md:h-12 md:w-12 rounded-2xl bg-stone-900 flex items-center justify-center shadow-lg group-hover:bg-amber-600 transition-all duration-500 group-hover:rotate-12">
               <RadioIcon className="h-5 w-5 md:h-6 md:w-6 text-white" strokeWidth={3} />
             </div>
             <span className="drop-shadow-sm flex flex-col leading-none">
               <span className="text-[8px] font-black tracking-[0.4em] text-stone-400 mb-1 group-hover:text-amber-600 transition-colors uppercase">Radio</span>
               <span className="text-stone-900 group-hover:text-amber-600 transition-colors">Chaabi<span className="text-amber-600 font-arabic tracking-normal not-italic ml-0.5">Dialna</span></span>
             </span>
           </h1>
         </Link>
         
         <div className="hidden lg:flex items-center gap-6 pointer-events-auto bg-white/90 backdrop-blur-2xl px-8 py-3 rounded-2xl border border-stone-200 shadow-xl shadow-stone-200/20">
           {navLinks.map(link => (
             <Link key={link.to} to={link.to as any} className="text-[10px] font-black uppercase tracking-[0.15em] no-underline text-stone-400 hover:text-stone-900 transition-all relative group/link" activeProps={{ className: 'text-stone-900' }}>
               {link.label}
               <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-amber-500 group-hover/link:w-full transition-all duration-300" />
             </Link>
           ))}
           <div className="h-6 w-px bg-stone-100 mx-2" />
           <button onClick={onOpenSearch} className="h-10 w-10 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-stone-400 hover:text-amber-600 hover:border-amber-100 transition-all shadow-sm active:scale-95"><Search className="h-5 w-5" strokeWidth={3} /></button>
           <Link to="/admin" className="h-10 w-10 rounded-xl bg-stone-900 text-white flex items-center justify-center hover:bg-amber-600 transition-all shadow-lg active:scale-95"><LayoutGrid className="h-5 w-5" strokeWidth={3} /></Link>
         </div>

         <div className="lg:hidden flex items-center gap-3 pointer-events-auto">
           <button onClick={onOpenSearch} className="h-11 w-11 rounded-2xl bg-white border border-stone-200 flex items-center justify-center text-stone-900 shadow-sm active:scale-95"><Search className="h-5 w-5" strokeWidth={3} /></button>
           <Link to="/admin" className="h-11 w-11 rounded-2xl bg-stone-900 text-white flex items-center justify-center shadow-lg active:scale-95 transition-all"><LayoutGrid className="h-5 w-5" strokeWidth={3} /></Link>
           <button onClick={() => setIsOpen(!isOpen)} className="h-11 w-11 rounded-2xl bg-white border border-stone-200 flex items-center justify-center text-stone-900 shadow-sm active:scale-95 transition-all">{isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
         </div>
       </div>

      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden pointer-events-auto bg-[#FAF9F6] animate-in fade-in zoom-in duration-500 flex flex-col">
          <div className="flex-1 flex flex-col items-center justify-center gap-6 p-12 text-center">
            {navLinks.map((link, i) => (
              <Link key={link.to} to={link.to as any} onClick={() => setIsOpen(false)} style={{ animationDelay: `${i * 50}ms` }} className="text-4xl font-black uppercase tracking-tighter no-underline text-stone-900 hover:text-amber-600 transition-all animate-in slide-in-from-bottom duration-500 fill-mode-both">{link.label}</Link>
            ))}
          </div>
          <div className="p-12 border-t border-stone-100 bg-stone-50 flex items-center justify-center gap-6">
            <a href="https://facebook.com/radiochaabidialna/" target="_blank" rel="noopener noreferrer" className="h-12 w-12 rounded-2xl bg-white border border-stone-200 flex items-center justify-center text-stone-400 hover:text-[#1877F2] transition-colors shadow-sm"><Facebook className="h-5 w-5" /></a>
            <a href="https://instagram.com/mzchaabi/" target="_blank" rel="noopener noreferrer" className="h-12 w-12 rounded-2xl bg-white border border-stone-200 flex items-center justify-center text-stone-400 hover:text-[#E4405F] transition-colors shadow-sm"><Instagram className="h-5 w-5" /></a>
            <a href="https://x.com/chaabidialna" target="_blank" rel="noopener noreferrer" className="h-12 w-12 rounded-2xl bg-white border border-stone-200 flex items-center justify-center text-stone-400 hover:text-stone-900 transition-colors shadow-sm"><Twitter className="h-5 w-5" /></a>
          </div>
        </div>
      )}
    </nav>
  )
}

function Footer() {
  return (
    <footer className="bg-white pt-12 pb-8 px-6 md:px-12 border-t border-stone-200 mt-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <h2 className="text-xl font-black italic uppercase tracking-tighter mb-3 text-stone-900 flex items-center gap-3">
             <RadioIcon className="h-5 w-5 text-amber-500" /> RadioChaabi
          </h2>
          <p className="text-stone-400 text-[10px] font-medium leading-relaxed max-w-xs italic uppercase tracking-wider">Patrimoine musical algérien.</p>
        </div>
        <div>
          <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-stone-300 mb-4">Navigation</h3>
          <ul className="list-none p-0 space-y-1.5">
            {['artistes', 'emissions', 'chansons', 'interviews'].map(path => (
              <li key={path}><Link to={`/${path}` as any} className="text-[9px] font-black uppercase tracking-widest text-stone-400 no-underline hover:text-amber-600 transition-colors block">{path}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-stone-300 mb-6">Suivez-nous</h3>
          <div className="flex gap-3">
             <a href="https://facebook.com/radiochaabidialna/" target="_blank" rel="noopener noreferrer" className="h-8 w-8 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-stone-400 hover:text-[#1877F2] hover:border-blue-100 transition-all shadow-sm group">
               <Facebook className="h-4 w-4" />
             </a>
             <a href="https://instagram.com/mzchaabi/" target="_blank" rel="noopener noreferrer" className="h-8 w-8 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-stone-400 hover:text-[#E4405F] hover:border-pink-100 transition-all shadow-sm group">
               <Instagram className="h-4 w-4" />
             </a>
             <a href="https://x.com/chaabidialna" target="_blank" rel="noopener noreferrer" className="h-8 w-8 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-stone-400 hover:text-stone-900 hover:border-stone-900 transition-all shadow-sm group">
               <Twitter className="h-4 w-4" />
             </a>
          </div>
          <div className="mt-8 pt-6 border-t border-stone-50"><Link to="/import-data" className="text-[7px] font-black uppercase tracking-[0.4em] text-stone-200 hover:text-amber-600 transition-all no-underline">Migration Système</Link></div>
        </div>
      </div>
      <div className="mt-12 pt-6 border-t border-stone-100 flex flex-col md:flex-row justify-between items-center gap-4 text-[7px] font-black uppercase tracking-[0.4em] text-stone-200">
        <div>© 2024 RADIOCHAABI</div>
        <div>ALGERIA ARCHIVES</div>
        <div>STUDIO V4.0</div>
      </div>
    </footer>
  )
}

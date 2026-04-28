import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Heart, Send, Quote, CheckCircle2, X } from 'lucide-react'
import { useState } from 'react'
import { Pagination } from '~/components/Pagination'

export const Route = createFileRoute('/dedicaces')({
  component: DedicacesPage,
})

const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return "Date inconnue";
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Archive";
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  } catch (e) {
    return "Archive";
  }
};

function DedicacesPage() {
  const [cursor, setCursor] = useState<string | null>(null)
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([])
  
  const { data: dedicacesData } = useSuspenseQuery(convexQuery(api.radio.listDedicacesPaginated, { 
    paginationOpts: { numItems: 8, cursor } 
  }))

  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const save = useMutation(api.radio.saveItem)
  const toggleLike = useMutation(api.radio.toggleLike)
  
  const dedicaces = dedicacesData.page

  const handleLike = (id: any) => {
    toggleLike({ table: "dedicaces", id })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const data = {
      nom: formData.get('nom'),
      pour: formData.get('pour'),
      description: formData.get('description'),
      likes: 0,
      created_at: new Date().toISOString()
    }
    
    await save({ table: "dedicaces", data })
    setLoading(false)
    setSent(true)
    setTimeout(() => {
      setSent(false)
      setShowForm(false)
    }, 3000)
  }

  const handleNextPage = () => {
    if (dedicacesData.continueCursor) {
      setCursorHistory([...cursorHistory, cursor])
      setCursor(dedicacesData.continueCursor)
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
        <div className="grid lg:grid-cols-3 gap-12 md:gap-20">
           {/* Sidebar Info */}
           <div className="lg:col-span-1">
              <div className="lg:sticky lg:top-40">
                 <h2 className="text-[8px] font-black uppercase tracking-[0.2em] text-amber-600 mb-4 italic">Le Mur</h2>
                 <h1 className="text-2xl md:text-4xl font-black tracking-tighter uppercase text-stone-900 leading-[0.85] mb-6">Les<br />Dédicaces.</h1>
                 <p className="text-sm text-stone-500 font-medium leading-relaxed mb-10 italic">
                    Partagez vos messages avec la communauté.
                 </p>
                 
                 {!showForm ? (
                    <button 
                      onClick={() => setShowForm(true)}
                      className="w-full flex items-center justify-center gap-4 bg-stone-900 text-white py-5 md:py-6 rounded-[32px] font-black uppercase tracking-widest text-[10px] md:text-xs hover:bg-amber-600 transition-all shadow-xl active:scale-95"
                    >
                       <Send className="h-4 w-4" />
                       Envoyer une dédicace
                    </button>
                 ) : (
                    <div className="bg-white p-8 rounded-[40px] border border-stone-200 shadow-2xl animate-in slide-in-from-top duration-500 relative overflow-hidden">
                       {sent ? (
                          <div className="py-12 flex flex-col items-center text-center">
                             <CheckCircle2 className="h-12 w-12 text-amber-600 mb-4 animate-bounce" />
                             <p className="text-stone-900 font-black uppercase text-[10px] tracking-widest">Message envoyé avec succès !</p>
                          </div>
                       ) : (
                          <>
                            <button onClick={() => setShowForm(false)} className="absolute top-6 right-6 text-stone-300 hover:text-stone-900 transition-colors"><X className="h-4 w-4" /></button>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-900 mb-6">Nouveau Message</h3>
                            <form onSubmit={handleSubmit} className="space-y-4">
                               <input required name="nom" placeholder="Votre Nom" className="w-full h-14 rounded-2xl bg-stone-50 border-none px-6 text-xs font-bold focus:ring-2 focus:ring-amber-400 outline-none" />
                               <input required name="pour" placeholder="Pour qui ?" className="w-full h-14 rounded-2xl bg-stone-50 border-none px-6 text-xs font-bold focus:ring-2 focus:ring-amber-400 outline-none" />
                               <textarea required name="description" rows={4} placeholder="Votre message..." className="w-full rounded-[24px] bg-stone-50 border-none p-6 text-xs font-bold focus:ring-2 focus:ring-amber-400 outline-none resize-none" />
                               <button disabled={loading} type="submit" className="w-full flex items-center justify-center gap-3 bg-amber-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] hover:bg-stone-900 transition-all disabled:opacity-50">
                                  {loading ? "Envoi..." : <><Send className="h-3 w-3" /> Publier sur le mur</>}
                               </button>
                            </form>
                          </>
                       )}
                    </div>
                 )}
              </div>
           </div>

           {/* Feed */}
           <div className="lg:col-span-2 space-y-6 md:space-y-8">
              {dedicaces.length === 0 ? (
                 <div className="bg-white rounded-[40px] p-20 text-center border border-stone-100 italic text-stone-300 font-medium">
                    Soyez le premier à envoyer une dédicace...
                 </div>
              ) : dedicaces.map((item: any) => (
                <div key={item._id} className="group relative bg-white rounded-[40px] p-6 md:p-10 border border-stone-200 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-900/5 transition-all duration-500">
                   <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-3">
                         <div className="h-10 w-10 md:h-12 md:w-12 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-center group-hover:bg-amber-50 transition-colors shadow-inner">
                            <div className="text-amber-600 font-black text-lg">{item.nom ? item.nom[0].toUpperCase() : 'A'}</div>
                         </div>
                         <div>
                            <h4 className="text-base md:text-xl font-black tracking-tight text-stone-900 uppercase italic truncate max-w-[150px] md:max-w-none group-hover:text-amber-600 transition-colors">{item.nom}</h4>
                            <p className="text-[8px] font-black uppercase tracking-widest text-amber-500/60 mt-0.5">Auditeur</p>
                         </div>
                      </div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-stone-300 whitespace-nowrap">
                         {formatDate(item.created_at)}
                      </div>
                   </div>

                   <div className="mb-6 md:mb-8 relative">
                      <div className="absolute -top-3 -left-3 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Quote className="h-6 w-6 text-stone-900 fill-current" />
                      </div>
                      <p className="text-base md:text-xl font-medium text-stone-700 leading-relaxed italic relative z-10">
                         <span className="text-amber-600 mr-2 text-[9px] uppercase font-black tracking-widest not-italic">Pour {item.pour} :</span>
                         "{item.description}"
                      </p>
                   </div>

                   <div className="flex items-center gap-8 pt-8 border-t border-stone-100">
                      <button 
                        onClick={() => handleLike(item._id)}
                        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-stone-400 hover:text-red-500 transition-all active:scale-90"
                      >
                         <Heart className={`h-4 w-4 md:h-5 md:w-5 transition-all ${item.likes > 0 ? 'fill-red-500 text-red-500 scale-110' : ''}`} />
                         <span className={item.likes > 0 ? 'text-red-500' : ''}>{item.likes || 0} Soutiens</span>
                      </button>
                   </div>
                </div>
              ))}

              <Pagination 
                currentPage={cursorHistory.length}
                canPreviousPage={cursorHistory.length > 0}
                canNextPage={!dedicacesData.isDone}
                onNextPage={handleNextPage}
                onPreviousPage={handlePreviousPage}
              />
           </div>
        </div>
      </div>
    </div>
  )
}

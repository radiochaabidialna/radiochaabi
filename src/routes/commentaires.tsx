import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { MessageSquare, Star, PlusCircle, Quote, Send, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/commentaires')({
  component: CommentairesPage,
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

function CommentairesPage() {
  const [numItems, setNumItems] = useState(24)
  const { data: commData } = useSuspenseQuery(convexQuery(api.radio.listCommentairesPaginated, { 
    paginationOpts: { numItems, cursor: null } 
  }))

  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [rating, setRating] = useState(5)
  const save = useMutation(api.radio.saveItem)

  const comments = commData.page

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const data = {
      nom: formData.get('nom'),
      email: formData.get('email'),
      message: formData.get('message'),
      rating: rating,
      created_at: new Date().toISOString()
    }
    
    await save({ table: "commentaires", data })
    setLoading(false)
    setSent(true)
    setTimeout(() => setSent(false), 5000)
    e.currentTarget.reset()
    setRating(5)
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pt-24 md:pt-40 pb-32 px-4 md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 mb-20">
           <div>
              <h2 className="text-[9px] font-black uppercase tracking-[0.4em] text-amber-600 mb-2 italic">Livre d'Or</h2>
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase text-stone-900 leading-none italic">Témoignages.</h1>
           </div>

           {/* ADD COMMENT FORM */}
           <div className="lg:max-w-xl w-full">
              {sent ? (
                <div className="bg-amber-50 border border-amber-200 p-8 rounded-[40px] flex flex-col items-center text-center animate-in zoom-in duration-300">
                   <CheckCircle2 className="h-12 w-12 text-amber-600 mb-4" />
                   <p className="text-stone-900 font-black uppercase text-xs tracking-widest">Merci pour votre témoignage !</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="bg-white p-8 md:p-10 rounded-[48px] border border-stone-100 shadow-2xl relative overflow-hidden group">
                   <div className="flex flex-col gap-6 relative z-10">
                      <div className="grid md:grid-cols-2 gap-4">
                         <input required name="nom" placeholder="Votre Nom" className="h-14 rounded-2xl bg-stone-50 border-none px-6 text-xs font-bold focus:ring-2 focus:ring-amber-400 outline-none" />
                         <input required name="email" type="email" placeholder="Votre Email" className="h-14 rounded-2xl bg-stone-50 border-none px-6 text-xs font-bold focus:ring-2 focus:ring-amber-400 outline-none" />
                      </div>
                      <textarea required name="message" rows={3} placeholder="Partagez votre expérience..." className="rounded-[32px] bg-stone-50 border-none p-6 text-xs font-bold focus:ring-2 focus:ring-amber-400 outline-none resize-none" />
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <span className="text-[8px] font-black uppercase text-stone-400 mr-2">Note :</span>
                            <div className="flex gap-1">
                               {[1,2,3,4,5].map(num => (
                                 <button type="button" key={num} onClick={() => setRating(num)} className="transition-transform active:scale-125">
                                   <Star className={`h-4 w-4 ${num <= rating ? 'fill-amber-400 text-amber-400' : 'text-stone-200'}`} />
                                 </button>
                               ))}
                            </div>
                         </div>
                         <button disabled={loading} type="submit" className="bg-stone-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] hover:bg-amber-600 transition-all flex items-center gap-3 disabled:opacity-50">
                            {loading ? "..." : <><Send className="h-3 w-3" /> Publier</>}
                         </button>
                      </div>
                   </div>
                </form>
              )}
           </div>
        </div>

        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {comments.map((c: any) => (
            <div key={c._id} className="bg-white p-10 rounded-[56px] border border-stone-100 shadow-xl relative flex flex-col group hover:border-amber-200 transition-all">
              <div className="absolute top-8 right-8 opacity-5 group-hover:opacity-10 transition-opacity"><Quote className="h-12 w-12" /></div>
              <div className="flex items-center gap-4 mb-8">
                 <div className="h-12 w-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-black uppercase shadow-inner">{c.nom[0]}</div>
                 <div>
                    <div className="text-sm font-black text-stone-900 uppercase">{c.nom}</div>
                    <div className="text-[8px] font-black text-stone-300 uppercase tracking-widest">{formatDate(c.created_at)}</div>
                 </div>
              </div>
              <p className="text-stone-500 text-sm font-medium italic leading-relaxed mb-8 flex-1">"{c.message}"</p>
              <div className="flex items-center gap-1">
                 {[...Array(5)].map((_, i) => (
                   <Star key={i} className={`h-3 w-3 ${i < (c.rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-stone-200'}`} />
                 ))}
              </div>
            </div>
          ))}
        </div>

        {!commData.isDone && (
          <div className="mt-24 flex justify-center">
            <button 
              onClick={() => setNumItems(prev => prev + 24)}
              className="group flex items-center gap-4 bg-stone-900 text-white px-12 py-6 rounded-3xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 transition-all shadow-xl"
            >
              <PlusCircle className="h-4 w-4" /> Voir plus de témoignages
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

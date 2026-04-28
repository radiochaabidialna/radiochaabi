import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '~/../convex/_generated/api'
import { Heart, MessageSquare, Plus, Send } from 'lucide-react'
import { useState } from 'react'
import { useMutation } from 'convex/react'

export const Route = createFileRoute('/dedicaces')({
  component: DedicacesPage,
})

function DedicacesPage() {
  const { data: dedicacesData } = useSuspenseQuery(convexQuery(api.radio.listDedicacesPaginated, { 
    paginationOpts: { numItems: 100, cursor: null } 
  }))
  const createDedicace = useMutation(api.radio.insertDedicaceLive)
  const [form, setForm] = useState({ nom: "", pour: "", description: "" })
  const [isAdding, setIsAdding] = useState(false)

  const items = dedicacesData.page

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nom || !form.description) return
    await createDedicace(form)
    setForm({ nom: "", pour: "", description: "" })
    setIsAdding(false)
  }

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-24">
           <div>
              <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500 mb-6">La Voix des Auditeurs</h2>
              <h1 className="text-7xl font-black tracking-tighter uppercase italic leading-none">Dédicaces.</h1>
           </div>
           <button 
             onClick={() => setIsAdding(!isAdding)}
             className="bg-white text-black px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-amber-500 transition-all shadow-2xl active:scale-95"
           >
              Envoyer un message
           </button>
        </div>

        {isAdding && (
          <div className="mb-24 animate-in slide-in-from-top duration-500">
             <div className="max-w-3xl mx-auto bg-neutral-900/50 border border-white/5 rounded-[48px] p-12">
                <form onSubmit={handleSubmit} className="space-y-8">
                   <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-2">Votre Nom</label>
                         <input 
                           value={form.nom} 
                           onChange={(e) => setForm({...form, nom: e.target.value})}
                           className="w-full bg-black border border-white/10 rounded-2xl p-5 text-sm font-bold outline-none focus:border-amber-500 transition-all"
                           placeholder="Ex: Ahmed de Paris"
                         />
                      </div>
                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-2">Pour qui ?</label>
                         <input 
                           value={form.pour} 
                           onChange={(e) => setForm({...form, pour: e.target.value})}
                           className="w-full bg-black border border-white/10 rounded-2xl p-5 text-sm font-bold outline-none focus:border-amber-500 transition-all"
                           placeholder="Ex: Ma famille à Alger"
                         />
                      </div>
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-2">Votre Message</label>
                      <textarea 
                        value={form.description} 
                        onChange={(e) => setForm({...form, description: e.target.value})}
                        className="w-full bg-black border border-white/10 rounded-3xl p-6 text-sm font-medium outline-none focus:border-amber-500 transition-all h-32"
                        placeholder="Écrivez votre dédicace ici..."
                      />
                   </div>
                   <button type="submit" className="w-full h-20 bg-amber-500 text-black rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 hover:bg-amber-400 transition-all">
                      <Send className="h-5 w-5" /> Envoyer à la radio
                   </button>
                </form>
             </div>
          </div>
        )}

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item: any) => (
            <div key={item._id} className="group relative rounded-[48px] bg-neutral-900/20 border border-white/5 p-12 transition-all duration-500 hover:border-amber-500/20">
               <div className="flex justify-between items-start mb-8">
                  <MessageSquare className="h-8 w-8 text-amber-500 opacity-30" />
                  <Heart className="h-5 w-5 text-neutral-800 hover:text-red-500 transition cursor-pointer" />
               </div>
               <p className="text-2xl font-black italic tracking-tight text-white mb-8 leading-snug">"{item.description}"</p>
               <div className="pt-8 border-t border-white/5 space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-500">{item.nom}</p>
                  {item.pour && <p className="text-[9px] font-black uppercase tracking-widest text-neutral-600 italic">pour {item.pour}</p>}
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

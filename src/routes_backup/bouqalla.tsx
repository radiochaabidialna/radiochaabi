import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '~/../convex/_generated/api'
import { Disc, Quote } from 'lucide-react'

export const Route = createFileRoute('/bouqalla')({
  component: BouqallaPage,
})

function BouqallaPage() {
  const { data: bouqallaData } = useSuspenseQuery(convexQuery(api.radio.listBouqallasPaginated, { 
    paginationOpts: { numItems: 100, cursor: null } 
  }))

  const items = bouqallaData.page

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-24 text-center">
           <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-amber-500 mb-6">Tradition Algéroise</h2>
           <h1 className="text-7xl font-black tracking-tighter uppercase italic leading-none">Bouqala.</h1>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item: any) => (
            <div key={item._id} className="group relative overflow-hidden rounded-[56px] bg-neutral-900/20 border border-white/5 p-12 transition-all duration-500 hover:border-amber-500/20 hover:bg-neutral-900/40 flex flex-col justify-between h-[500px]">
               <div>
                  <div className="flex justify-between items-start mb-12">
                     <Quote className="h-10 w-10 text-amber-500/20 group-hover:text-amber-500 transition-colors" />
                     <span className="text-[10px] font-black text-neutral-800 group-hover:text-amber-500/30 font-mono transition-colors">#{item.num}</span>
                  </div>
                  <p className="text-3xl font-serif text-amber-500 italic leading-snug font-medium text-right mb-12" dir="rtl">{item.arabe}</p>
               </div>
               
               <div className="space-y-6 pt-10 border-t border-white/5">
                  <p className="text-neutral-300 text-lg leading-relaxed font-medium italic">"{item.francais}"</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-neutral-600 group-hover:text-neutral-400 transition-colors">{item.phonetic}</p>
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

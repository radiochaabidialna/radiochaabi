import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '../../convex/_generated/api'
import { Sparkles, RefreshCw, Quote } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/bouqalla')({
  component: BouqallaPage,
})

function BouqallaPage() {
  const { data: bouqallas } = useSuspenseQuery(convexQuery(api.radio.listBouqallasPaginated, { 
    paginationOpts: { numItems: 1000, cursor: null } 
  }))
  
  const [index, setIndex] = useState(() => Math.floor(Math.random() * (bouqallas?.page?.length || 1)))
  const current = bouqallas?.page?.[index]

  const next = () => {
    if (bouqallas?.page?.length) {
      setIndex(Math.floor(Math.random() * bouqallas.page.length))
    }
  }

  if (!current) return <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-stone-400 uppercase font-black tracking-widest">Initialisation...</div>;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 flex items-center justify-center px-4 md:px-12 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none">
         <div className="absolute top-20 left-20 border-[40px] border-stone-900 rounded-full w-[600px] h-[600px]" />
         <div className="absolute bottom-40 right-20 border-[20px] border-amber-600 rounded-full w-[400px] h-[400px]" />
      </div>

      <div className="relative max-w-4xl w-full text-center">
        <div className="mb-12 md:mb-20 inline-flex items-center gap-4 rounded-full bg-amber-50 border border-amber-200 px-6 md:px-10 py-3 md:py-4 shadow-sm">
           <Sparkles className="h-4 w-4 text-amber-600" />
           <span className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.4em] text-amber-700">Tradition de la Casbah</span>
        </div>

        {/* The Card */}
        <div className="bg-white rounded-[40px] border border-stone-200 p-8 md:p-16 shadow-2xl shadow-stone-200/60 relative group">
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 h-12 w-12 rounded-2xl bg-amber-600 flex items-center justify-center text-white shadow-xl">
             <Quote className="h-5 w-5 fill-current" />
          </div>

          <div className="space-y-10 md:space-y-16 relative">
            <p className="text-3xl md:text-5xl font-black italic tracking-tighter leading-tight text-stone-900 font-serif">
              "{current.arabe}"
            </p>

            <div className="h-px w-16 md:w-32 bg-gradient-to-r from-transparent via-amber-200 to-transparent mx-auto" />

            <div className="space-y-4">
              <p className="text-lg md:text-2xl font-medium text-stone-500 italic max-w-2xl mx-auto leading-relaxed">
                {current.francais}
              </p>
              
              <p className="text-[11px] md:text-xs text-stone-400 font-bold uppercase tracking-[0.2em] max-w-lg mx-auto">
                {current.phonetic}
              </p>
            </div>
          </div>
        </div>

        <button 
          onClick={next}
          className="mt-16 md:mt-24 group flex items-center gap-6 mx-auto bg-stone-900 text-white px-10 md:px-16 py-5 md:py-7 rounded-[32px] font-black uppercase tracking-[0.2em] text-[10px] md:text-xs hover:bg-amber-600 transition-all hover:scale-105 shadow-2xl active:scale-95"
        >
          <RefreshCw className="h-5 w-5 group-hover:rotate-180 transition-transform duration-700" />
          Tirer une autre bouqalla
        </button>

        <div className="mt-12 md:mt-20 text-[9px] md:text-[11px] font-black uppercase tracking-[0.6em] text-stone-300 text-center w-full">
          Héritage Poétique Algérien
        </div>
      </div>
    </div>
  )
}

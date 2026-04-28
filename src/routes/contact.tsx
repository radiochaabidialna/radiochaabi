import { createFileRoute } from '@tanstack/react-router'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute('/contact')({
  component: ContactPage,
})

function ContactPage() {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const save = useMutation(api.radio.saveItem)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const data = {
      nom: formData.get('nom'),
      email: formData.get('email'),
      phone: formData.get('phone') || "",
      sujet: formData.get('sujet'),
      message: formData.get('message'),
      created_at: new Date().toISOString()
    }
    
    await save({ table: "contacts", data })
    setLoading(false)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <div className="bg-white p-12 md:p-20 rounded-[64px] shadow-2xl border border-stone-100 text-center max-w-2xl animate-in zoom-in duration-500">
           <CheckCircle2 className="h-24 w-24 text-amber-500 mx-auto mb-10" />
           <h1 className="text-4xl font-black tracking-tighter uppercase text-stone-900 mb-6 italic">Message Envoyé.</h1>
           <p className="text-stone-500 font-medium italic mb-10 text-lg">Merci pour votre message. Nous vous répondrons dans les plus brefs délais.</p>
           <button onClick={() => setSent(false)} className="bg-stone-900 text-white px-12 py-6 rounded-3xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 transition-all">Envoyer un autre message</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pt-24 md:pt-40 pb-32">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="grid lg:grid-cols-2 gap-20 md:gap-32 items-start">
           <div>
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-amber-600 mb-4 italic">Contactez RadioChaabi</h2>
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase text-stone-900 leading-[0.85] mb-12 italic">Restons<br />Connectés.</h1>
              
              <div className="space-y-10">
                 <div className="flex gap-6">
                    <div className="h-14 w-14 rounded-2xl bg-white shadow-xl flex items-center justify-center text-amber-600 border border-stone-100"><Mail className="h-6 w-6" /></div>
                    <div>
                       <div className="text-[10px] font-black uppercase tracking-widest text-stone-400 mb-1">Email</div>
                       <div className="text-lg font-black italic">contact@radiochaabi.dz</div>
                    </div>
                 </div>
                 <div className="flex gap-6">
                    <div className="h-14 w-14 rounded-2xl bg-white shadow-xl flex items-center justify-center text-amber-600 border border-stone-100"><Phone className="h-6 w-6" /></div>
                    <div>
                       <div className="text-[10px] font-black uppercase tracking-widest text-stone-400 mb-1">Téléphone</div>
                       <div className="text-lg font-black italic">+213 (0) 21 XX XX XX</div>
                    </div>
                 </div>
                 <div className="flex gap-6">
                    <div className="h-14 w-14 rounded-2xl bg-white shadow-xl flex items-center justify-center text-amber-600 border border-stone-100"><MapPin className="h-6 w-6" /></div>
                    <div>
                       <div className="text-[10px] font-black uppercase tracking-widest text-stone-400 mb-1">Localisation</div>
                       <div className="text-lg font-black italic">Alger, Algérie</div>
                    </div>
                 </div>
              </div>
           </div>

           <div className="bg-white p-10 md:p-16 rounded-[64px] border border-stone-100 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none"><Mail className="h-64 w-64" /></div>
              <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                 <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                       <label className="text-[9px] font-black uppercase tracking-widest text-stone-400 ml-4 italic">Votre Nom</label>
                       <input required name="nom" className="w-full h-16 rounded-3xl bg-stone-50 border-none px-8 text-sm font-bold focus:ring-2 focus:ring-amber-400 outline-none" placeholder="El Hadi..." />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[9px] font-black uppercase tracking-widest text-stone-400 ml-4 italic">Votre Email</label>
                       <input required name="email" type="email" className="w-full h-16 rounded-3xl bg-stone-50 border-none px-8 text-sm font-bold focus:ring-2 focus:ring-amber-400 outline-none" placeholder="nom@exemple.com" />
                    </div>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[9px] font-black uppercase tracking-widest text-stone-400 ml-4 italic">Sujet</label>
                    <input required name="sujet" className="w-full h-16 rounded-3xl bg-stone-50 border-none px-8 text-sm font-bold focus:ring-2 focus:ring-amber-400 outline-none" placeholder="Question sur les archives..." />
                 </div>
                 <div className="space-y-3">
                    <label className="text-[9px] font-black uppercase tracking-widest text-stone-400 ml-4 italic">Message</label>
                    <textarea required name="message" rows={6} className="w-full rounded-[40px] bg-stone-50 border-none p-8 text-sm font-bold focus:ring-2 focus:ring-amber-400 outline-none resize-none" placeholder="Votre message ici..." />
                 </div>
                 <button 
                   disabled={loading}
                   type="submit" 
                   className="w-full flex items-center justify-center gap-4 bg-stone-900 text-white py-7 rounded-[32px] font-black uppercase tracking-widest text-xs hover:bg-amber-600 transition-all shadow-2xl disabled:opacity-50"
                 >
                    {loading ? "Envoi en cours..." : <><Send className="h-5 w-5" /> Envoyer le message</>}
                 </button>
              </form>
           </div>
        </div>
      </div>
    </div>
  )
}

import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect, useMemo, useRef } from 'react'
import { useAction, useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { 
  Lock, Mail, ChevronRight, LayoutDashboard, Settings, Users, Music, 
  Radio, LogOut, ShieldCheck, AlertCircle, Plus, Trash2, Edit2, 
  Search, X, Check, Filter, Database, MessageSquare, Heart, Info,
  Calendar, Mic, Upload, Loader2, FileAudio, Image as ImageIcon, UserPlus, Eye,
  Star, MessageCircle, MoreVertical
} from 'lucide-react'

export const Route = createFileRoute('/admin')({
  component: AdminPage,
})

const TABLES = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'artistes', label: 'Artistes', icon: <Users className="h-4 w-4" /> },
  { id: 'chansons', label: 'Chansons', icon: <Music className="h-4 w-4" /> },
  { id: 'emissions', label: 'Émissions', icon: <Radio className="h-4 w-4" /> },
  { id: 'interviews', label: 'Interviews', icon: <Mic className="h-4 w-4" /> },
  { id: 'bouqalla', label: 'Bouqalla', icon: <Database className="h-4 w-4" /> },
  { id: 'dedicaces', label: 'Dédicaces', icon: <Heart className="h-4 w-4" /> },
  { id: 'commentaires', label: 'Livre d\'or', icon: <MessageCircle className="h-4 w-4" /> },
  { id: 'categories', label: 'Catégories', icon: <Filter className="h-4 w-4" /> },
  { id: 'users', label: 'Utilisateurs', icon: <Lock className="h-4 w-4" /> },
  { id: 'contacts', label: 'Contacts', icon: <Mail className="h-4 w-4" /> },
  { id: 'emission_invites', label: 'Gestion Invités', icon: <UserPlus className="h-4 w-4" /> },
  { id: 'emission_comments', label: 'Commentaires Émissions', icon: <MessageSquare className="h-4 w-4" /> },
  { id: 'emission_views', label: 'Statistiques Vues', icon: <Eye className="h-4 w-4" /> },
]

function AdminPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [activeTable, setActiveTable] = useState('dashboard')
  
  const loginAction = useAction(api.auth_legacy.verifyLegacyLogin)

  useEffect(() => {
    const savedUser = localStorage.getItem('radio_chaabi_admin')
    if (savedUser) {
      try { setUser(JSON.parse(savedUser)) } catch (e) { localStorage.removeItem('radio_chaabi_admin') }
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      const result = await loginAction({ email, password })
      if (result.success) {
        setUser(result.user)
        localStorage.setItem('radio_chaabi_admin', JSON.stringify(result.user))
      } else { setError(result.error || "Identifiants incorrects") }
    } catch (err: any) { setError("Erreur serveur : " + err.message) } finally { setIsLoading(false) }
  }

  const handleLogout = () => { setUser(null); localStorage.removeItem('radio_chaabi_admin'); }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white rounded-[48px] p-10 md:p-12 shadow-2xl border border-stone-100">
           <div className="h-16 w-16 bg-stone-900 rounded-[20px] flex items-center justify-center mb-10 shadow-xl rotate-3">
              <Lock className="h-8 w-8 text-amber-500" />
           </div>
           <h1 className="text-3xl font-black uppercase italic text-stone-900 mb-2 tracking-tighter leading-none">Console<br />Admin.</h1>
           <p className="text-[10px] font-black uppercase tracking-[0.3em] text-stone-400 mb-10">Authentification requise</p>
           <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-stone-400 ml-2">Email</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@radiochaabi.dz" className="w-full h-14 bg-stone-50 border border-stone-100 rounded-2xl px-5 text-sm font-bold focus:bg-white focus:border-amber-400 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-stone-400 ml-2">Code d'accès</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full h-14 bg-stone-50 border border-stone-100 rounded-2xl px-5 text-sm font-bold focus:bg-white focus:border-amber-400 outline-none transition-all" />
              </div>
              {error && <p className="text-red-500 text-[10px] font-black uppercase bg-red-50 p-4 rounded-xl border border-red-100 flex items-center gap-2"><AlertCircle className="h-3 w-3" /> {error}</p>}
              <button type="submit" disabled={isLoading} className="w-full h-16 bg-stone-900 text-white rounded-[24px] font-black uppercase tracking-[0.2em] text-[11px] hover:bg-amber-600 transition-all shadow-2xl disabled:opacity-50 mt-4">
                {isLoading ? "Vérification..." : "Entrer dans la console"}
              </button>
           </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-20 lg:pt-24 flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-80 bg-white border-r border-stone-200 p-8 flex flex-col gap-8 lg:h-[calc(100vh-96px)] lg:sticky lg:top-24 overflow-y-auto custom-scrollbar">
        <div>
           <div className="flex items-center gap-3 mb-2">
             <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
             <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-600 italic">Administrateur</h2>
           </div>
           <h1 className="text-2xl font-black uppercase italic tracking-tighter text-stone-900 leading-none">{user.nom || "Utilisateur"}</h1>
        </div>
        
        <nav className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-1.5 pb-4 lg:pb-0 no-scrollbar">
          {TABLES.map((t) => (
            <button
              key={t.id} onClick={() => setActiveTable(t.id)}
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap group ${
                activeTable === t.id ? 'bg-stone-900 text-white shadow-xl translate-x-1' : 'text-stone-500 hover:bg-stone-50'
              }`}
            >
              <span className={activeTable === t.id ? 'text-amber-500' : 'group-hover:text-stone-900 transition-colors'}>{t.icon}</span> 
              {t.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-8 border-t border-stone-100">
           <button onClick={handleLogout} className="flex items-center gap-4 px-5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-stone-400 hover:text-red-500 transition-colors w-full group">
             <LogOut className="h-5 w-5 group-hover:rotate-180 transition-transform duration-500" /> Déconnexion
           </button>
        </div>
      </aside>

      {/* Content Area */}
      <main className="flex-1 p-6 md:p-12 lg:p-16">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-100 rounded-lg text-[9px] font-black uppercase tracking-widest text-stone-400 mb-3 border border-stone-200">
                <Database className="h-3 w-3" /> {activeTable === 'dashboard' ? 'Vue d\'ensemble' : 'Table système'}
              </div>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic text-stone-900 leading-none">
                {TABLES.find(t => t.id === activeTable)?.label}<span className="text-amber-500">.</span>
              </h1>
            </div>
            <div className="text-right">
               <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">Dernière synchronisation</p>
               <p className="text-[10px] font-bold text-stone-400">{new Date().toLocaleTimeString()}</p>
            </div>
          </div>
          
          {activeTable === 'dashboard' ? (
            <AdminDashboard />
          ) : (
            <TableManager 
              table={activeTable} 
              onSwitchTable={(t: string) => setActiveTable(t)} 
            />
          )}
        </div>
      </main>
    </div>
  )
}

function AdminDashboard() {
  const stats = useQuery(api.radio.getAdminStats);

  if (!stats) return <Loader2 className="h-10 w-10 text-amber-500 animate-spin mx-auto mt-20" />;

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Artistes" value={stats.counts.artistes} icon={<Users className="h-5 w-5" />} />
          <StatCard label="Emissions" value={stats.counts.emissions} icon={<Radio className="h-5 w-5" />} />
          <StatCard label="Chansons" value={stats.counts.chansons} icon={<Music className="h-5 w-5" />} />
          <StatCard label="Livre d'or" value={stats.counts.commentaires} icon={<MessageCircle className="h-5 w-5" />} />
       </div>

       <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-[48px] p-10 border border-stone-100 shadow-xl space-y-8">
             <h3 className="text-xl font-black uppercase italic tracking-tighter text-stone-900">Performance Globale.</h3>
             <div className="grid grid-cols-2 gap-8">
                <div className="p-8 bg-stone-50 rounded-[32px] border border-stone-100">
                   <p className="text-[9px] font-black uppercase tracking-widest text-stone-400 mb-2">Total Auditions</p>
                   <p className="text-4xl font-black italic text-stone-900">{stats.stats.totalViews.toLocaleString()}</p>
                   <div className="mt-4 h-1.5 w-full bg-stone-200 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 w-[70%]" />
                   </div>
                </div>
                <div className="p-8 bg-stone-50 rounded-[32px] border border-stone-100">
                   <p className="text-[9px] font-black uppercase tracking-widest text-stone-400 mb-2">Total Soutiens (Likes)</p>
                   <p className="text-4xl font-black italic text-stone-900">{stats.stats.totalLikes.toLocaleString()}</p>
                   <div className="mt-4 h-1.5 w-full bg-stone-200 rounded-full overflow-hidden">
                      <div className="h-full bg-red-500 w-[45%]" />
                   </div>
                </div>
             </div>
          </div>

          <div className="bg-stone-900 rounded-[48px] p-10 text-white space-y-8 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-10"><Database className="h-32 w-32" /></div>
             <h3 className="text-xl font-black uppercase italic tracking-tighter relative z-10 text-amber-500">Activités Récentes.</h3>
             <div className="space-y-6 relative z-10">
                {stats.recentActivity.lastComment ? (
                   <div className="space-y-2">
                      <p className="text-[8px] font-black uppercase tracking-widest text-stone-500">Dernier Commentaire</p>
                      <p className="text-sm font-bold italic">"{stats.recentActivity.lastComment.message.substring(0, 80)}..."</p>
                      <p className="text-[8px] font-black text-amber-500 uppercase">{stats.recentActivity.lastComment.nom}</p>
                   </div>
                ) : <p className="text-xs italic text-stone-500">Aucun message</p>}
                
                <div className="h-px bg-white/5" />

                {stats.recentActivity.lastDedicace ? (
                   <div className="space-y-2">
                      <p className="text-[8px] font-black uppercase tracking-widest text-stone-500">Dernière Dédicace</p>
                      <p className="text-sm font-bold italic">"{stats.recentActivity.lastDedicace.description.substring(0, 80)}..."</p>
                      <p className="text-[8px] font-black text-amber-500 uppercase">Pour {stats.recentActivity.lastDedicace.pour}</p>
                   </div>
                ) : <p className="text-xs italic text-stone-500">Aucune dédicace</p>}
             </div>
          </div>
       </div>
    </div>
  );
}

function StatCard({ label, value, icon }: any) {
  return (
    <div className="bg-white p-8 rounded-[40px] border border-stone-100 shadow-lg hover:border-amber-400 transition-all group">
       <div className="flex items-center justify-between mb-6">
          <div className="h-12 w-12 rounded-2xl bg-stone-50 flex items-center justify-center text-stone-300 group-hover:bg-amber-50 group-hover:text-amber-500 transition-colors">{icon}</div>
          <ChevronRight className="h-4 w-4 text-stone-100 group-hover:text-stone-300" />
       </div>
       <p className="text-[10px] font-black uppercase tracking-widest text-stone-400 mb-1">{label}</p>
       <p className="text-3xl font-black italic text-stone-900 tabular-nums">{value}</p>
    </div>
  )
}

function SafeImage({ src, className, alt }: { src: string, className?: string, alt?: string }) {
  const isStorageId = src && !src.startsWith('http') && !src.startsWith('/') && !src.includes('.');
  const storageUrl = useQuery(api.radio.getFileUrl, 
    isStorageId ? { storageId: src as any } : "skip" as any
  );
  
  const fixPath = (p: string) => {
    if (!p) return ""
    if (p.startsWith('http') || p.startsWith('/music/') || p.startsWith('data:')) return p
    return `/music/${p}`
  }

  const finalSrc = storageUrl || fixPath(src);
  return <img src={finalSrc} className={className} alt={alt} />;
}

function TableManager({ table, onSwitchTable }: { table: string, onSwitchTable: (t: string) => void }) {
  const [search, setSearch] = useState('')
  const [editingItem, setEditingItem] = useState<any>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  
  const data = useQuery(api.radio.listAll, { table })
  const removeDoc = useMutation(api.radio.removeDoc)
  const saveItem = useMutation(api.radio.saveItem)
  const saveEmissionWithGuests = useMutation(api.radio.saveEmissionWithGuests)

  const filteredData = useMemo(() => {
    if (!data) return []
    if (!search) return data
    const s = search.toLowerCase()
    return data.filter((item: any) => 
      Object.values(item).some(val => String(val).toLowerCase().includes(s))
    )
  }, [data, search])

  if (!data) return (
    <div className="py-40 flex flex-col items-center justify-center gap-8">
       <div className="relative">
         <Loader2 className="h-12 w-12 text-amber-500 animate-spin" strokeWidth={3} />
         <div className="absolute inset-0 bg-amber-500/10 blur-xl animate-pulse" />
       </div>
       <div className="text-center">
         <span className="font-black uppercase text-[11px] tracking-[0.6em] text-stone-300 block mb-2">Chargement du patrimoine</span>
         <span className="text-[9px] font-bold text-stone-200 uppercase tracking-widest italic">Veuillez patienter...</span>
       </div>
    </div>
  )

  return (
    <div className="space-y-12">
      {/* Search & Actions */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="relative flex-1 group">
          <div className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-300 group-focus-within:text-amber-600 group-focus-within:scale-110 transition-all duration-300">
            <Search strokeWidth={3} />
          </div>
          <input 
            value={search} onChange={(e) => setSearch(e.target.value)} 
            placeholder={`Filtrer les ${table.replace(/_/g, ' ')}...`}
            className="w-full h-20 bg-white border border-stone-200 rounded-[32px] pl-16 pr-8 text-sm font-bold outline-none focus:border-amber-400 shadow-sm focus:shadow-2xl focus:shadow-stone-200/40 transition-all"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-6 top-1/2 -translate-y-1/2 text-stone-300 hover:text-stone-900 transition-colors">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        <button 
          onClick={() => { setEditingItem(null); setIsFormOpen(true); }} 
          className="h-20 px-12 rounded-[32px] bg-stone-900 text-white text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-4 shadow-2xl hover:bg-amber-600 transition-all active:scale-95 group"
        >
          <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform" strokeWidth={3} /> Nouvel Enregistrement
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-stone-200 rounded-[56px] overflow-hidden shadow-2xl shadow-stone-200/20">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-stone-50/50 border-b border-stone-100">
                <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.3em] text-stone-400">Réf.</th>
                <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.3em] text-stone-400">Description / Titre</th>
                <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.3em] text-stone-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-10 py-32 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <AlertCircle className="h-8 w-8 text-stone-100" />
                      <span className="font-black uppercase text-[11px] text-stone-200 tracking-widest italic">Aucun enregistrement ne correspond</span>
                    </div>
                  </td>
                </tr>
              ) : filteredData.map((item: any) => (
                <tr key={item._id} className="hover:bg-stone-50/30 transition-all group">
                  <td className="px-10 py-10 text-[11px] font-black text-stone-300 tabular-nums">
                    #{item.mysql_id || item._id.substring(0, 8)}
                  </td>
                  <td className="px-10 py-10">
                    <div className="flex flex-col gap-2">
                      <span className="text-base font-black uppercase tracking-tight text-stone-900 group-hover:text-amber-600 transition-colors leading-none">
                        {table === 'emissions' ? (
                          <div className="flex items-center gap-3">
                             <span className="text-amber-600 font-black">N°{item.numero_emission}</span>
                             <span>›</span>
                             <span>{item.guest_names || item.titre}</span>
                          </div>
                        ) : item.emission_title && item.user_ip ? `Vue: ${item.emission_title} › ${item.user_ip}` : 
                         (item.emission_title ? `${item.emission_title} › ${item.artist_name}` : 
                         (item.artiste_nom || item.nom || item.titre || item.arabe || item.pour || item.email || item.sujet || item.invite_externe_nom || "Entrée sans nom"))}
                      </span>
                      <div className="flex flex-wrap items-center gap-6 text-[10px] text-stone-400 font-bold uppercase tracking-widest italic">
                        {item.created_at && <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3 text-stone-200" /> {typeof item.created_at === 'number' ? new Date(item.created_at).toLocaleDateString() : item.created_at}</span>}
                        {item.views !== undefined && <span className="flex items-center gap-1.5 text-amber-600/60"><Eye className="h-3 w-3" /> {item.views} vues</span>}
                        {item.likes !== undefined && <span className="flex items-center gap-1.5 text-red-400/60"><Heart className="h-3 w-3" /> {item.likes} likes</span>}
                        {item.rating !== undefined && <span className="flex items-center gap-1.5 text-amber-500/60"><Star className="h-3 w-3 fill-current" /> {item.rating}/5</span>}
                        <span className="truncate max-w-sm opacity-60">
                          {item.guest_names || item.bio || item.description || item.message || item.audio || item.phonetic || item._id}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-10 text-right">
                    <div className="flex justify-end items-center gap-3 opacity-20 group-hover:opacity-100 transition-opacity">
                      {table === 'emissions' && (
                        <button 
                          onClick={() => onSwitchTable('emission_invites')}
                          className="px-5 py-3 rounded-2xl bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white transition-all text-[9px] font-black uppercase flex items-center gap-2 border border-amber-100 shadow-sm"
                        >
                          <UserPlus className="h-4 w-4" /> Invités
                        </button>
                      )}
                      <button 
                        onClick={() => { setEditingItem(item); setIsFormOpen(true); }} 
                        className="p-4 rounded-2xl bg-stone-50 text-stone-400 hover:bg-stone-900 hover:text-white transition-all shadow-sm active:scale-90"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={async () => { if(confirm('⚠️ ATTENTION : Voulez-vous supprimer définitivement cet enregistrement ?')) await removeDoc({ table, id: item._id }) }} 
                        className="p-4 rounded-2xl bg-stone-50 text-stone-400 hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-90"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <EditModal 
          table={table} 
          initialData={editingItem || {}} 
          onClose={() => setIsFormOpen(false)}
          onSave={async (data: any, guests?: any[]) => {
            try {
              if (table === 'emissions') {
                await saveEmissionWithGuests({ id: editingItem?._id, data, guests: guests || [] })
              } else {
                await saveItem({ table, id: editingItem?._id, data })
              }
              setIsFormOpen(false)
            } catch (e: any) { 
              console.error(e);
              alert("Erreur de sauvegarde : " + e.message);
            }
          }}
        />
      )}
    </div>
  )
}

function EditModal({ table, initialData, onClose, onSave }: any) {
  const [formData, setFormData] = useState({...initialData})
  const [guests, setGuests] = useState<any[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const [uploading, setUploading] = useState<string | null>(null)
  const generateUploadUrl = useMutation(api.radio.generateUploadUrl)
  
  // Advanced Details for Emissions
  const emissionDetails = useQuery(api.radio.getEmissionDetails, table === 'emissions' && initialData._id ? { id: initialData._id } : "skip" as any);

  useEffect(() => {
    if (emissionDetails?.guests) {
      setGuests(emissionDetails.guests.map((g: any) => ({
        artiste_id: g.artiste_id,
        invite_externe_nom: g.invite_externe_nom,
        invite_externe_type: g.invite_externe_type,
        invite_externe_image: g.invite_externe_image,
        invite_externe_bio: g.invite_externe_bio,
        ordre: g.ordre || 0,
        artist_name: g.artist_name // virtual for UI
      })))
    }
  }, [emissionDetails])

  const config: any = {
    artistes: { fields: ['nom', 'bio', 'image', 'categorie_id', 'user_id', 'views', 'likes'], selects: { categorie_id: 'categories', user_id: 'users' } },
    chansons: { fields: ['titre', 'artiste_mysql_id', 'image', 'audio', 'categorie_id', 'user_id', 'views', 'likes'], selects: { artiste_mysql_id: 'artistes', categorie_id: 'categories', user_id: 'users' } },
    emissions: { fields: ['titre', 'description', 'image', 'audio', 'numero_emission', 'date_emission', 'categorie_id', 'animateur_id', 'views', 'likes'], selects: { categorie_id: 'categories', animateur_id: 'users' } },
    interviews: { fields: ['artiste_nom', 'artiste_mysql_id', 'image', 'audio', 'date_interview', 'categorie_id', 'user_id', 'views', 'likes'], selects: { artiste_mysql_id: 'artistes', categorie_id: 'categories', user_id: 'users' } },
    bouqalla: { fields: ['arabe', 'francais', 'phonetic', 'num'], selects: {} },
    dedicaces: { fields: ['nom', 'pour', 'description', 'likes'], selects: {} },
    commentaires: { fields: ['nom', 'email', 'message', 'rating'], selects: {} },
    categories: { fields: ['nom'], selects: {} },
    users: { fields: ['nom', 'email', 'role', 'password'], selects: {} },
    contacts: { fields: ['nom', 'email', 'phone', 'sujet', 'message'], selects: {} },
    emission_invites: { fields: ['emission_id', 'artiste_id', 'invite_externe_nom', 'invite_externe_bio', 'invite_externe_image', 'ordre'], selects: { emission_id: 'emissions', artiste_id: 'artistes' } },
    emission_comments: { fields: ['emission_id', 'nom', 'email', 'message'], selects: { emission_id: 'emissions' } },
    emission_views: { fields: ['emission_id', 'user_ip', 'created_at'], selects: { emission_id: 'emissions' } }
  }

  const current = config[table] || { fields: Object.keys(initialData).filter(k => !k.startsWith('_') && k !== 'mysql_id'), selects: {} }

  const handleUpload = async (f: string, e: any) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(f);
    try {
      const url = await generateUploadUrl();
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type }, body: file });
      const { storageId } = await res.json();
      setFormData({ ...formData, [f]: storageId });
    } catch (e) { alert("Erreur lors du transfert du fichier."); } finally { setUploading(null); }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10">
      <div className="absolute inset-0 bg-stone-900/80 backdrop-blur-2xl animate-in fade-in duration-500" onClick={onClose} />
      <div className="relative w-full max-w-4xl bg-white rounded-[64px] shadow-2xl p-8 md:p-16 max-h-[92vh] overflow-y-auto animate-in zoom-in duration-500 custom-scrollbar border border-white/20">
        
        {/* Header */}
        <div className="flex justify-between items-start mb-16">
          <div>
             <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 rounded-lg text-[9px] font-black uppercase tracking-widest text-amber-700 mb-4 border border-amber-200">
               <Settings className="h-3 w-3" /> Modification Table
             </div>
             <h3 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter text-stone-900 leading-none">{table}<span className="text-amber-500">.</span></h3>
          </div>
          <button onClick={onClose} className="h-14 w-14 bg-stone-50 hover:bg-red-500 hover:text-white rounded-2xl flex items-center justify-center transition-all group active:scale-90">
            <X className="h-6 w-6 text-stone-400 group-hover:text-white transition-all" />
          </button>
        </div>

        <form onSubmit={async (e) => { e.preventDefault(); setIsSaving(true); await onSave(formData, guests); setIsSaving(false); }} className="space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {current.fields.map((f: string) => (
              <div key={f} className={['bio', 'description', 'francais', 'arabe', 'invite_externe_bio', 'message'].includes(f) ? 'md:col-span-2' : ''}>
                <label className="block text-[10px] font-black uppercase tracking-[0.4em] text-stone-400 mb-4 ml-2 flex items-center gap-2">
                  <div className="h-1 w-1 rounded-full bg-amber-500" />
                  {f.replace(/_/g, ' ')}
                </label>
                
                {current.selects[f] ? (
                  <SelectField table={current.selects[f]} value={formData[f]} onChange={(v: any) => setFormData({...formData, [f]: v})} />
                ) : ['image', 'audio', 'invite_externe_image'].includes(f) ? (
                  <div className="flex gap-4">
                    <input type="text" value={formData[f] || ''} onChange={e => setFormData({...formData, [f]: e.target.value})} className="flex-1 h-16 bg-stone-50 border border-stone-100 rounded-2xl px-6 text-sm font-bold focus:bg-white focus:border-amber-400 outline-none transition-all shadow-inner" placeholder="Storage ID ou URL..." />
                    <label className="cursor-pointer h-16 w-16 bg-stone-900 text-white rounded-2xl flex items-center justify-center hover:bg-amber-600 transition-all shadow-lg active:scale-90">
                      {uploading === f ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
                      <input type="file" className="hidden" onChange={(e) => handleUpload(f, e)} />
                    </label>
                  </div>
                ) : ['bio', 'description', 'francais', 'arabe', 'invite_externe_bio', 'message'].includes(f) ? (
                  <textarea value={formData[f] || ''} onChange={e => setFormData({...formData, [f]: e.target.value})} className="w-full h-48 bg-stone-50 border border-stone-100 rounded-[32px] p-8 text-base font-medium resize-none focus:bg-white focus:border-amber-400 transition-all outline-none shadow-inner italic leading-relaxed" placeholder="Saisir le contenu..." />
                ) : (
                  <input 
                    type={f === 'password' ? 'password' : (['views', 'likes', 'numero_emission', 'num', 'ordre', 'rating', 'emission_id', 'artiste_id', 'categorie_id', 'user_id', 'artiste_mysql_id', 'animateur_id'].includes(f) ? 'number' : 'text')} 
                    value={formData[f] || ''} 
                    onChange={e => setFormData({...formData, [f]: e.target.value})} 
                    className="w-full h-16 bg-stone-50 border border-stone-100 rounded-2xl px-6 text-sm font-bold focus:bg-white focus:border-amber-400 transition-all outline-none shadow-inner" 
                    placeholder={`Entrer ${f}...`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Special Section for Emissions */}
          {table === 'emissions' && (
            <div className="pt-16 border-t border-stone-100 space-y-12">
               <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xl font-black uppercase italic tracking-tighter text-stone-900">Gestion des Invités.</h4>
                    <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest mt-1">Ajoutez des artistes ou des intervenants externes à cette émission</p>
                  </div>
               </div>
               
               <div className="grid md:grid-cols-1 gap-10">
                  <div className="bg-stone-50 p-8 rounded-[40px] border border-stone-100 flex flex-col">
                     <div className="flex-1 space-y-4">
                       {guests.length > 0 ? (
                          <div className="grid sm:grid-cols-2 gap-4">
                             {guests.map((g: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between bg-white p-5 rounded-2xl border border-stone-100 shadow-sm group/row">
                                   <div className="flex items-center gap-4">
                                      <div className="h-10 w-10 rounded-full bg-stone-50 border border-stone-100 overflow-hidden flex items-center justify-center">
                                         {g.invite_externe_image ? (
                                            <SafeImage src={g.invite_externe_image} className="h-full w-full object-cover" />
                                         ) : <Users className="h-4 w-4 text-stone-200" />}
                                      </div>
                                      <div className="flex flex-col">
                                         <span className="text-xs font-black uppercase italic text-stone-900">
                                           {g.artiste_id ? (g.artist_name || 'Artiste de la base') : g.invite_externe_nom}
                                         </span>
                                         <span className="text-[7px] font-black text-amber-500 uppercase tracking-widest mt-1">
                                           {g.artiste_id ? 'ARTISTE ARCHIVE' : (g.invite_externe_type || 'INVITÉ EXTERNE')}
                                         </span>
                                      </div>
                                   </div>
                                   <button 
                                      type="button"
                                      onClick={() => setGuests(guests.filter((_, i) => i !== idx))}
                                      className="p-3 rounded-xl bg-stone-50 text-stone-300 hover:bg-red-500 hover:text-white transition-all"
                                   >
                                      <Trash2 className="h-3.5 w-3.5" />
                                   </button>
                                </div>
                             ))}
                          </div>
                       ) : <div className="py-12 text-center border-2 border-dashed border-stone-200 rounded-3xl"><p className="text-[10px] font-bold text-stone-300 italic">Aucun invité pour le moment</p></div>}
                     </div>

                     <div className="mt-10 pt-10 border-t border-stone-100">
                        <GuestAdder onAdd={(g) => setGuests([...guests, g])} />
                     </div>
                  </div>
               </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-6 pt-16 border-t border-stone-100">
            <button type="button" onClick={onClose} className="flex-1 h-20 text-[11px] font-black uppercase tracking-[0.4em] text-stone-400 hover:text-red-500 transition-colors">Annuler les modifications</button>
            <button 
              type="submit" 
              disabled={isSaving || uploading !== null} 
              className="flex-[2] h-20 bg-stone-900 text-white rounded-[32px] font-black uppercase tracking-[0.3em] text-[11px] hover:bg-amber-600 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.25)] disabled:opacity-50 transition-all hover:-translate-y-1 active:scale-95"
            >
              {isSaving ? (
                <div className="flex items-center justify-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin" /> Sauvegarde sécurisée...
                </div>
              ) : "Valider l'enregistrement"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function SelectField({ table, value, onChange }: { table: string, value: any, onChange: (v: any) => void }) {
  const options = useQuery(api.radio.getOptions, { table })
  if (!options) return (
    <div className="h-16 bg-stone-50 animate-pulse rounded-2xl border border-stone-100 flex items-center px-6">
       <div className="h-3 w-32 bg-stone-100 rounded-full" />
    </div>
  )
  return (
    <div className="relative group">
       <select 
         value={value || ''} 
         onChange={(e) => onChange(e.target.value)} 
         className="w-full h-16 bg-stone-50 border border-stone-100 rounded-2xl px-6 text-sm font-bold outline-none appearance-none focus:bg-white focus:border-amber-400 transition-all cursor-pointer shadow-inner pr-12"
       >
         <option value="">-- Sélectionner {table.replace(/_/g, ' ')} --</option>
         {options.map((opt: any) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
       </select>
       <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-stone-300 group-hover:text-amber-500 transition-colors">
         <MoreVertical className="h-5 w-5" />
       </div>
    </div>
  )
}

function GuestAdder({ onAdd }: { onAdd: (g: any) => void }) {
  const [type, setType] = useState<'internal' | 'external'>('internal')
  const [artisteId, setArtisteId] = useState('')
  const [extNom, setExtNom] = useState('')
  const [extType, setExtType] = useState('Autre')
  const [extImage, setExtImage] = useState('')
  const [extBio, setExtBio] = useState('')
  const [uploading, setUploading] = useState(false)
  
  const generateUploadUrl = useMutation(api.radio.generateUploadUrl)
  const artists = useQuery(api.radio.getOptions, { table: 'artistes' })

  const handleUpload = async (e: any) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    try {
      const url = await generateUploadUrl();
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type }, body: file });
      const { storageId } = await res.json();
      setExtImage(storageId);
    } catch (e) { alert("Erreur upload"); } finally { setUploading(false); }
  }

  const handleAdd = () => {
    if (type === 'internal' && artisteId) {
      const art = artists?.find(a => String(a.id) === String(artisteId))
      onAdd({ artiste_id: Number(artisteId), artist_name: art?.label, ordre: 0 })
      setArtisteId('')
    } else if (type === 'external' && extNom) {
      onAdd({ 
        invite_externe_nom: extNom, 
        invite_externe_type: extType, 
        invite_externe_image: extImage,
        invite_externe_bio: extBio,
        ordre: 0 
      })
      setExtNom('')
      setExtBio('')
      setExtImage('')
    }
  }

  const EXTERNE_TYPES = ['Acteur','Actrice','Journaliste','Historien','Animatrice','Animateur','Autre']

  return (
    <div className="space-y-8 bg-stone-100/50 p-8 rounded-[32px] border border-stone-200 shadow-inner">
       <div className="flex items-center justify-between mb-2">
          <h5 className="text-[11px] font-black uppercase tracking-widest text-stone-900 flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-amber-600" />
            Ajouter un intervenant
          </h5>
          <div className="flex gap-2 p-1 bg-white border border-stone-100 rounded-xl shadow-sm">
            <button type="button" onClick={() => setType('internal')} className={`px-4 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${type === 'internal' ? 'bg-stone-900 text-white shadow-md' : 'text-stone-400 hover:text-stone-900'}`}>Artiste Base</button>
            <button type="button" onClick={() => setType('external')} className={`px-4 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${type === 'external' ? 'bg-stone-900 text-white shadow-md' : 'text-stone-400 hover:text-stone-900'}`}>Externe</button>
          </div>
       </div>
       
       <div className="space-y-6">
          {type === 'internal' ? (
             <div className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-[8px] font-black uppercase tracking-widest text-stone-400 mb-3 ml-1">Sélectionner l'Artiste</label>
                  <SelectField table="artistes" value={artisteId} onChange={setArtisteId} />
                </div>
                <button 
                  type="button" 
                  onClick={handleAdd}
                  disabled={!artisteId}
                  className="h-16 px-10 rounded-2xl bg-stone-900 text-white text-[9px] font-black uppercase tracking-[0.2em] hover:bg-amber-600 transition-all shadow-lg active:scale-95 disabled:opacity-30"
                >
                  Lier l'artiste
                </button>
             </div>
          ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top duration-300">
                <div className="md:col-span-1">
                   <label className="block text-[8px] font-black uppercase tracking-widest text-stone-400 mb-3 ml-1">Nom complet</label>
                   <input value={extNom} onChange={e => setExtNom(e.target.value)} placeholder="Ex: Dr. Ahmed..." className="w-full h-14 bg-white border border-stone-200 rounded-xl px-5 text-xs font-bold focus:border-amber-400 outline-none transition-all shadow-sm" />
                </div>
                <div className="md:col-span-1">
                   <label className="block text-[8px] font-black uppercase tracking-widest text-stone-400 mb-3 ml-1">Fonction / Type</label>
                   <select value={extType} onChange={e => setExtType(e.target.value)} className="w-full h-14 bg-white border border-stone-200 rounded-xl px-5 text-xs font-bold focus:border-amber-400 outline-none transition-all shadow-sm">
                      {EXTERNE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                   </select>
                </div>
                <div className="md:col-span-2">
                   <label className="block text-[8px] font-black uppercase tracking-widest text-stone-400 mb-3 ml-1">Portrait (Image)</label>
                   <div className="flex gap-3">
                      <input value={extImage} onChange={e => setExtImage(e.target.value)} placeholder="URL ou Storage ID..." className="flex-1 h-14 bg-white border border-stone-200 rounded-xl px-5 text-xs font-bold focus:border-amber-400 outline-none transition-all shadow-sm" />
                      <label className="cursor-pointer h-14 w-14 bg-stone-900 text-white rounded-xl flex items-center justify-center hover:bg-amber-600 transition-all shadow-lg active:scale-90">
                        {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
                        <input type="file" className="hidden" onChange={handleUpload} />
                      </label>
                   </div>
                </div>
                <div className="md:col-span-2">
                   <label className="block text-[8px] font-black uppercase tracking-widest text-stone-400 mb-3 ml-1">Biographie courte</label>
                   <textarea value={extBio} onChange={e => setExtBio(e.target.value)} placeholder="Présentation de l'invité..." className="w-full h-32 bg-white border border-stone-200 rounded-2xl p-5 text-xs font-bold resize-none focus:border-amber-400 transition-all outline-none shadow-sm" />
                </div>
                <div className="md:col-span-2 flex justify-end">
                   <button 
                     type="button" 
                     onClick={handleAdd}
                     disabled={!extNom}
                     className="h-14 px-12 rounded-xl bg-amber-600 text-white text-[9px] font-black uppercase tracking-[0.2em] hover:bg-stone-900 transition-all shadow-lg active:scale-95 disabled:opacity-30"
                   >
                     Ajouter cet invité externe
                   </button>
                </div>
             </div>
          )}
       </div>
    </div>
  )
}

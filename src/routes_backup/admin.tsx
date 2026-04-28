import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMutation } from "convex/react";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "~/../convex/_generated/api";
import { Trash2, Edit3, Table as TableIcon, Search, X, Check, Plus, FolderPlus, Disc, Mic2, Radio as RadioIcon, Music, User as UserIcon } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

const fixPath = (p: string) => {
  if (!p) return "";
  if (p.startsWith("http") || p.startsWith("/music/")) return p;
  return `/music/${p}`;
};

function AdminPage() {
  const tables = [
    { id: "artistes", label: "Artistes", icon: UserIcon },
    { id: "chansons", label: "Chansons", icon: Music },
    { id: "emissions", label: "Émissions", icon: RadioIcon },
    { id: "interviews", label: "Interviews", icon: Mic2 },
    { id: "categories", label: "Catégories", icon: FolderPlus },
    { id: "bouqalla", label: "Bouqalla", icon: Disc },
    { id: "dedicaces", label: "Dédicaces", icon: TableIcon },
    { id: "commentaires", label: "Commentaires", icon: TableIcon },
    { id: "contacts", label: "Contacts", icon: TableIcon },
    { id: "users", label: "Utilisateurs", icon: TableIcon },
  ];

  const [selectedTable, setSelectedTable] = useState("artistes");
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);
  
  const { data } = useSuspenseQuery(convexQuery(api.radio.listAll, { table: selectedTable }));
  const remove = useMutation(api.radio.removeDoc);
  const save = useMutation(api.radio.saveItem);
  
  const filteredData = useMemo(() => {
    return data.filter((item: any) => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [data, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { _id, _creationTime, ...cleanData } = editingItem;
    // Basic number conversion for common fields
    if (cleanData.mysql_id) cleanData.mysql_id = Number(cleanData.mysql_id);
    if (cleanData.views) cleanData.views = Number(cleanData.views);
    if (cleanData.likes) cleanData.likes = Number(cleanData.likes);
    if (cleanData.numero_emission) cleanData.numero_emission = Number(cleanData.numero_emission);

    await save({ 
      table: selectedTable, 
      id: _id, 
      data: cleanData 
    });
    setEditingItem(null);
    setIsAdding(false);
  };

  const startAdd = () => {
    setIsAdding(true);
    // Create empty template based on first item or generic
    const template: any = data[0] ? { ...data[0] } : {};
    Object.keys(template).forEach(key => {
      if (key.startsWith("_")) delete template[key];
      else if (typeof template[key] === "number") template[key] = 0;
      else template[key] = "";
    });
    setEditingItem(template);
  };

  return (
    <div className="flex bg-[#050505] text-neutral-300 min-h-screen pt-24 font-sans selection:bg-amber-500/30">
      {/* Sidebar Admin */}
      <div className="w-72 border-r border-white/5 bg-[#0a0a0a] p-8 fixed h-screen overflow-y-auto pt-32">
        <div className="mb-10 px-2">
            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-amber-500/50 mb-1">RadioChaabi</h2>
            <p className="text-xl font-black text-white tracking-tighter italic">Console Admin</p>
        </div>
        <nav className="space-y-2">
          {tables.map(t => (
            <button
              key={t.id}
              onClick={() => { setSelectedTable(t.id); setEditingItem(null); setIsAdding(false); }}
              className={`flex w-full items-center gap-4 rounded-2xl px-5 py-3.5 text-xs font-black uppercase tracking-widest transition-all duration-300 ${
                selectedTable === t.id 
                ? "bg-amber-500 text-black shadow-2xl shadow-amber-500/20 translate-x-2" 
                : "hover:bg-white/5 text-neutral-500 hover:text-white"
              }`}
            >
              <t.icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-72 p-16">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="mb-16 flex items-end justify-between gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-4">
                <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-600">Base de données en temps réel</span>
              </div>
              <h1 className="text-6xl font-black tracking-tighter text-white uppercase italic leading-none">{selectedTable}</h1>
              <p className="mt-6 text-neutral-500 font-medium max-w-xl leading-relaxed">
                Gestion centralisée des {selectedTable}. Modifiez, supprimez ou ajoutez de nouveaux enregistrements instantanément.
              </p>
            </div>
            
            <div className="flex flex-col items-end gap-6">
               <div className="relative group">
                  <Search className="absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600 group-focus-within:text-amber-500 transition-colors" />
                  <input 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filtrer les données..."
                    className="w-80 rounded-2xl border border-white/5 bg-neutral-900/50 py-4 pl-14 pr-8 text-sm font-bold outline-none focus:border-amber-500/50 focus:bg-neutral-900 transition-all"
                  />
               </div>
               <button 
                 onClick={startAdd}
                 className="flex items-center gap-3 rounded-2xl bg-white px-8 py-4 text-xs font-black uppercase tracking-widest text-black hover:bg-amber-500 transition-all active:scale-95 shadow-xl"
               >
                 <Plus className="h-4 w-4" /> Ajouter {selectedTable.slice(0, -1)}
               </button>
            </div>
          </div>

          {/* Edit/Add Form Overlay */}
          {editingItem && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-black/80 backdrop-blur-md">
              <div className="w-full max-w-2xl bg-[#111] rounded-[40px] border border-white/10 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <form onSubmit={handleSave} className="p-12 space-y-8">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-3xl font-black italic tracking-tighter text-white uppercase">
                        {isAdding ? "Nouvel Enregistrement" : "Modifier l'entrée"}
                    </h2>
                    <button type="button" onClick={() => setEditingItem(null)} className="text-neutral-500 hover:text-white">
                        <X className="h-6 w-6" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-6 max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
                    {Object.keys(editingItem).map(key => {
                      if (key.startsWith("_")) return null;
                      return (
                        <div key={key} className={key === "bio" || key === "description" || key === "message" ? "col-span-2" : "col-span-1"}>
                          <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-600 mb-3 ml-1">{key.replace(/_/g, ' ')}</label>
                          {key === "bio" || key === "description" || key === "message" ? (
                            <textarea 
                              value={editingItem[key] || ""} 
                              onChange={(e) => setEditingItem({...editingItem, [key]: e.target.value})}
                              className="w-full bg-black border border-white/5 rounded-2xl p-5 text-sm font-medium text-white outline-none focus:border-amber-500/50 h-32"
                            />
                          ) : (
                            <input 
                              value={editingItem[key] || ""} 
                              onChange={(e) => setEditingItem({...editingItem, [key]: e.target.value})}
                              className="w-full bg-black border border-white/5 rounded-2xl p-5 text-sm font-bold text-white outline-none focus:border-amber-500/50"
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex gap-4 pt-6 border-t border-white/5">
                    <button type="submit" className="flex-1 bg-amber-500 text-black py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-amber-500/20 hover:bg-amber-400 transition-all">
                       Sauvegarder les modifications
                    </button>
                    <button type="button" onClick={() => setEditingItem(null)} className="px-10 bg-neutral-800 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs">
                       Annuler
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Results Grid/Table */}
          <div className="grid gap-4">
            {filteredData.map((item: any) => (
              <div 
                key={item._id} 
                className="group flex items-center gap-10 rounded-[32px] bg-neutral-900/20 p-8 border border-white/5 hover:border-white/10 hover:bg-neutral-900/40 transition-all duration-500"
              >
                <div className="w-20 font-mono text-[10px] text-amber-500/30 font-bold">#{item.mysql_id || "NEW"}</div>
                
                <div className="flex-1 flex items-center gap-8 min-w-0">
                    {item.image && (
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-2xl border border-white/10">
                        <img src={fixPath(item.image)} className="h-full w-full object-cover" alt="" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-2xl font-black tracking-tight text-white truncate uppercase italic">{item.nom || item.titre || item.arabe || "Élément"}</h3>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-neutral-600">
                          {item.created_at || (item._creationTime && format(new Date(item._creationTime), "dd MMMM yyyy", { locale: fr })) || "Date inconnue"}
                        </span>
                        {item.role && <span className="text-[10px] font-black uppercase tracking-widest text-amber-500/50 px-2 py-0.5 rounded-full border border-amber-500/10">{item.role}</span>}
                      </div>
                    </div>
                </div>

                <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-neutral-500">
                   <div className="text-right">
                      <div className="text-white mb-1">{item.views || 0}</div>
                      <div>Vues</div>
                   </div>
                   <div className="text-right">
                      <div className="text-white mb-1">{item.likes || 0}</div>
                      <div>Likes</div>
                   </div>
                </div>

                <div className="flex items-center gap-3">
                   <button 
                    onClick={() => setEditingItem(item)}
                    className="h-12 w-12 flex items-center justify-center rounded-xl bg-neutral-800 text-neutral-400 hover:bg-white hover:text-black transition-all shadow-lg"
                   >
                     <Edit3 className="h-5 w-5" />
                   </button>
                   <button 
                    onClick={() => { if(confirm("Supprimer définitivement cet élément ?")) remove({ table: selectedTable, id: item._id }) }}
                    className="h-12 w-12 flex items-center justify-center rounded-xl bg-neutral-800 text-red-500/40 hover:bg-red-500 hover:text-white transition-all shadow-lg"
                   >
                     <Trash2 className="h-5 w-5" />
                   </button>
                </div>
              </div>
            ))}

            {filteredData.length === 0 && (
               <div className="py-40 text-center rounded-[40px] border border-dashed border-white/5">
                  <div className="text-4xl font-black text-neutral-800 uppercase italic mb-4">Aucun résultat</div>
                  <p className="text-neutral-600 font-bold uppercase tracking-widest text-xs">Ajustez vos filtres ou ajoutez une entrée</p>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

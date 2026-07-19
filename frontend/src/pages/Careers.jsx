import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { 
  Briefcase, MapPin, Layers, Zap, ChevronRight, X, Send, CheckCircle, 
  Upload, Trash2, AlertCircle, FileBadge, Search, Filter,
  ArrowRight, Clock, Users, Star, Building, TrendingUp, Globe
} from 'lucide-react';

/* ─── Zone de dépôt de fichier ─── */
const FileDropZone = ({ label, accept, required, multiple, file, files, onFileChange, onRemove, hint }) => {
  const inputRef = useRef();
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = multiple ? Array.from(e.dataTransfer.files) : e.dataTransfer.files[0] || null;
    onFileChange(dropped);
  }, [multiple, onFileChange]);

  const handleInput = (e) => {
    const selected = multiple ? Array.from(e.target.files) : e.target.files[0] || null;
    onFileChange(selected);
    e.target.value = '';
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' o';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' Ko';
    return (bytes / (1024 * 1024)).toFixed(1) + ' Mo';
  };

  const getIcon = (name) => {
    const ext = name.split('.').pop().toLowerCase();
    if (ext === 'pdf') return '📄';
    if (['doc', 'docx'].includes(ext)) return '📝';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return '🖼️';
    return '📎';
  };

  const fileList = multiple ? (files || []) : (file ? [file] : []);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">{label}</label>
        {required
          ? <span className="text-[9px] font-black text-red-500 bg-red-50 px-2 py-0.5 rounded-full uppercase tracking-widest border border-red-200">Obligatoire</span>
          : <span className="text-[9px] font-black text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase tracking-widest">Facultatif</span>
        }
      </div>
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        className={`relative cursor-pointer border-2 border-dashed rounded-2xl p-6 transition-all flex flex-col items-center justify-center gap-2 text-center ${
          dragging ? 'border-emerald-500 bg-emerald-50 scale-[1.01]' : 'border-slate-200 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/40'
        }`}
        style={{ minHeight: '90px' }}
      >
        <Upload size={20} className={dragging ? 'text-emerald-500' : 'text-slate-300'} />
        <p className="text-xs font-bold text-slate-400">
          Glissez-déposez ou <span className="text-emerald-600 underline underline-offset-2">parcourir</span>
        </p>
        {hint && <p className="text-[10px] text-slate-300">{hint}</p>}
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" onChange={handleInput} />
      </div>
      {fileList.length > 0 && (
        <div className="space-y-2 mt-1">
          {fileList.map((f, i) => (
            <div key={i} className="flex items-center gap-3 bg-white border border-slate-100 rounded-xl px-4 py-2.5 shadow-sm">
              <span className="text-base">{getIcon(f.name)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-700 truncate">{f.name}</p>
                <p className="text-[10px] text-slate-400">{formatSize(f.size)}</p>
              </div>
              <button type="button" onClick={() => onRemove(i)} className="text-slate-300 hover:text-red-500 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const DEPT_CONFIG = {
  'Comptabilité': { 
    gradient: 'from-blue-600 to-indigo-700', 
    badge: 'bg-blue-100 text-blue-700 border-blue-200',
    tag: 'bg-blue-50 text-blue-600',
    dot: 'bg-blue-500',
    icon: '💼'
  },
  'Sécurité': { 
    gradient: 'from-orange-500 to-red-600', 
    badge: 'bg-orange-100 text-orange-700 border-orange-200',
    tag: 'bg-orange-50 text-orange-600',
    dot: 'bg-orange-500',
    icon: '🛡️'
  },
  'BTP': { 
    gradient: 'from-emerald-600 to-green-700', 
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    tag: 'bg-emerald-50 text-emerald-600',
    dot: 'bg-emerald-500',
    icon: '🏗️'
  },
  'Pédagogie': { 
    gradient: 'from-purple-600 to-violet-700', 
    badge: 'bg-purple-100 text-purple-700 border-purple-200',
    tag: 'bg-purple-50 text-purple-600',
    dot: 'bg-purple-500',
    icon: '📚'
  },
  'Direction': { 
    gradient: 'from-slate-700 to-slate-900', 
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    tag: 'bg-slate-50 text-slate-600',
    dot: 'bg-slate-500',
    icon: '🎯'
  },
  'default': { 
    gradient: 'from-teal-600 to-cyan-700', 
    badge: 'bg-teal-100 text-teal-700 border-teal-200',
    tag: 'bg-teal-50 text-teal-600',
    dot: 'bg-teal-500',
    icon: '⚡'
  }
};

const getDept = (dept) => DEPT_CONFIG[dept] || DEPT_CONFIG.default;

/* ─── Page Careers ─── */
const Careers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [showApply, setShowApply] = useState(false);
  const [applyForm, setApplyForm] = useState({ nom: '', prenoms: '', email: '', telephone: '', motivation: '' });
  const [cvFile, setCvFile] = useState(null);
  const [lmFile, setLmFile] = useState(null);
  const [otherFiles, setOtherFiles] = useState([]);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applyLoading, setApplyLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const resetForm = () => {
    setApplyForm({ nom: '', prenoms: '', email: '', telephone: '', motivation: '' });
    setCvFile(null); setLmFile(null); setOtherFiles([]); setFormError('');
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!cvFile) { setFormError('Veuillez charger votre CV (obligatoire).'); return; }
    setApplyLoading(true);
    try {
      const toBase64 = (f) => new Promise((res, rej) => {
        const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f);
      });
      const cvB64 = await toBase64(cvFile);
      const lmB64 = lmFile ? await toBase64(lmFile) : '';
      const othersB64 = await Promise.all(otherFiles.map(f => toBase64(f)));
      await axios.post('/api/applications', {
        offerId: selectedOffer.id,
        nom: applyForm.nom, prenoms: applyForm.prenoms,
        email: applyForm.email, telephone: applyForm.telephone,
        cv: cvB64, cvName: cvFile.name,
        lm: lmB64, lmName: lmFile ? lmFile.name : '',
        otherDocs: othersB64.map((b, i) => ({ data: b, name: otherFiles[i].name })),
        date: new Date().toISOString(), statut: 'Nouveau', motivation: applyForm.motivation
      });
      setApplySuccess(true);
      setOffers(prev => prev.map(o => o.id === selectedOffer.id ? { ...o, candidats: (o.candidats || 0) + 1 } : o));
      setTimeout(() => { setApplySuccess(false); setShowApply(false); setSelectedOffer(null); resetForm(); }, 3500);
    } catch {
      setFormError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setApplyLoading(false);
    }
  };

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await axios.get('/api/sirh-data');
        setOffers(res.data.recruitment.filter(o => o.statut !== 'Clôturé'));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

  const filteredOffers = offers.filter(o => {
    const haystack = `${o.poste} ${o.departement} ${o.site} ${o.type}`.toLowerCase();
    const matchSearch = haystack.includes(searchTerm.toLowerCase());
    const matchDept = deptFilter === 'all' || o.departement === deptFilter;
    const matchType = typeFilter === 'all' || o.type === typeFilter;
    return matchSearch && matchDept && matchType;
  });

  const uniqueDepts = [...new Set(offers.map(o => o.departement))];

  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* ── Sticky Navigation Bar ── */}
      <header className="bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-md">
              <Briefcase className="text-white" size={18} />
            </div>
            <div>
              <h1 className="font-black text-lg tracking-tighter leading-none text-slate-900">CARRIÈRES</h1>
              <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Portail de Recrutement</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 text-xs font-bold text-slate-400">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              {offers.length} poste(s) ouvert(s)
            </span>
          </div>
        </div>
      </header>

      {/* ── Hero Banner ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 text-white">
        {/* Decorative Shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-emerald-600 opacity-10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 -left-10 w-64 h-64 bg-teal-500 opacity-10 rounded-full blur-2xl"></div>
          <div className="absolute top-1/2 left-1/3 w-96 h-96 bg-indigo-700 opacity-5 rounded-full blur-3xl"></div>
          {/* Dot grid */}
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)', backgroundSize: '28px 28px' }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-28 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 rounded-full px-4 py-1.5 mb-8">
              <TrendingUp size={14} className="text-emerald-400" />
              <span className="text-[11px] font-black uppercase tracking-widest text-emerald-300">Nous recrutons activement</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black mb-6 tracking-tighter leading-tight">
              Rejoignez une équipe qui<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">bâtit l'Afrique de demain.</span>
            </h2>
            <p className="text-lg text-slate-400 font-medium leading-relaxed max-w-xl mb-10">
              Découvrez nos opportunités de carrière en Côte d'Ivoire. Nous cherchons des talents passionnés et ambitieux.
            </p>

            {/* Stats Row */}
            <div className="flex flex-wrap gap-6">
              {[
                [offers.length, 'Postes Ouverts', <Briefcase size={16} />],
                [uniqueDepts.length, 'Départements', <Building size={16} />],
                ['Abidjan', 'Siège Principal', <Globe size={16} />],
              ].map(([val, label, icon]) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-emerald-400">{icon}</div>
                  <div>
                    <p className="text-xl font-black text-white">{val}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Search & Filters Bar ── */}
      <div className="bg-white border-b border-slate-100 shadow-sm sticky top-[72px] z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all"
              placeholder="Rechercher un poste, département, site..."
            />
          </div>

          <div className="flex gap-3 flex-wrap">
            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black outline-none cursor-pointer hover:border-emerald-400 transition-all appearance-none"
            >
              <option value="all">Tous les départements</option>
              {uniqueDepts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>

            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black outline-none cursor-pointer hover:border-emerald-400 transition-all appearance-none"
            >
              <option value="all">Tous les contrats</option>
              <option value="CDI">CDI</option>
              <option value="CDD">CDD</option>
              <option value="Stage">Stage</option>
            </select>

            <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-wider">
              <Filter size={14} />
              {filteredOffers.length} résultat(s)
            </div>
          </div>
        </div>
      </div>

      {/* ── Offers Grid ── */}
      <main className="max-w-7xl mx-auto px-6 py-16">
        {loading ? (
          <div className="py-32 text-center">
            <div className="inline-flex items-center gap-3 text-slate-400 font-bold text-sm">
              <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              Chargement des opportunités...
            </div>
          </div>
        ) : filteredOffers.length === 0 ? (
          <div className="py-32 text-center">
            <Briefcase size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="font-black text-slate-400 uppercase tracking-widest text-sm">Aucune offre ne correspond à votre recherche</p>
            <button onClick={() => { setSearchTerm(''); setDeptFilter('all'); setTypeFilter('all'); }} className="mt-4 text-emerald-600 font-bold text-sm hover:underline">
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {filteredOffers.map(o => {
              const cfg = getDept(o.departement);
              return (
                <div
                  key={o.id}
                  onClick={() => setSelectedOffer(o)}
                  className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer group overflow-hidden flex flex-col"
                >
                  {/* Card Top Gradient Strip */}
                  <div className={`h-2 w-full bg-gradient-to-r ${cfg.gradient}`}></div>

                  <div className="p-7 flex flex-col flex-1">
                    {/* Card Header */}
                    <div className="flex items-start justify-between mb-5">
                      <div className={`w-14 h-14 bg-gradient-to-br ${cfg.gradient} rounded-2xl flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform`}>
                        {cfg.icon}
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${cfg.badge}`}>{o.type}</span>
                        {o.dateFin && (
                          <p className="text-[9px] font-bold text-orange-500 mt-1 flex items-center gap-1 justify-end">
                            <Clock size={10} /> Expire le {new Date(o.dateFin).toLocaleDateString('fr-FR')}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Job Title */}
                    <h3 className="text-xl font-black text-slate-900 leading-tight uppercase tracking-tight mb-3 group-hover:text-emerald-700 transition-colors">
                      {o.poste}
                    </h3>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${cfg.tag}`}>
                        <MapPin size={11} /> {o.site}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${cfg.tag}`}>
                        <Layers size={11} /> {o.departement}
                      </span>
                    </div>

                    {/* Skills Preview */}
                    {o.competences && (
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {o.competences.split(',').slice(0, 3).map(s => s.trim()).filter(Boolean).map(skill => (
                          <span key={skill} className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] font-black uppercase rounded-md">{skill}</span>
                        ))}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="mt-auto pt-5 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Users size={14} />
                        <span className="text-xs font-bold">{o.candidats || 0} candidat(s)</span>
                      </div>
                      <div className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${cfg.gradient} text-white text-[10px] font-black uppercase rounded-xl shadow group-hover:shadow-lg transition-all`}>
                        Postuler <ArrowRight size={13} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ── "Pourquoi nous rejoindre" Section ── */}
      <section className="bg-white border-t border-slate-100 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-black uppercase tracking-tighter text-slate-900 mb-3">Pourquoi nous rejoindre ?</h3>
            <p className="text-slate-400 font-medium">Faites partie d'une entreprise qui valorise ses collaborateurs.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '🚀', title: 'Évolution rapide', desc: 'Des plans de carrière structurés et des promotions méritocratiques.' },
              { icon: '🤝', title: 'Équipe soudée', desc: 'Une culture d\'entreprise bienveillante et collaborative.' },
              { icon: '📈', title: 'Rémunération compétitive', desc: 'Des salaires attractifs avec avantages et primes de performance.' },
              { icon: '🌍', title: 'Impact réel', desc: 'Contribuez à des projets qui transforment l\'économie ivoirienne.' },
            ].map(item => (
              <div key={item.title} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-emerald-50 hover:border-emerald-100 transition-all group">
                <span className="text-3xl mb-4 block">{item.icon}</span>
                <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight mb-2 group-hover:text-emerald-700 transition-colors">{item.title}</h4>
                <p className="text-xs font-medium text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <Briefcase size={14} className="text-white" />
            </div>
            <div>
              <p className="text-xs font-black text-white uppercase tracking-wider">Portail Carrières</p>
              <p className="text-[10px] text-slate-500">© {new Date().getFullYear()} — Côte d'Ivoire</p>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 text-center">
            Toutes vos candidatures sont traitées en toute confidentialité par notre équipe RH.
          </p>

        </div>
      </footer>

      {/* ── Modal Détail Offre ── */}
      {selectedOffer && !showApply && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[100] flex items-center justify-center p-4" onClick={() => setSelectedOffer(null)}>
          <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
            {/* Modal Header with gradient */}
            <div className={`bg-gradient-to-r ${getDept(selectedOffer.departement).gradient} p-8 text-white relative overflow-hidden`}>
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-wider">{selectedOffer.type}</span>
                    <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-wider">{selectedOffer.departement}</span>
                  </div>
                  <h3 className="text-3xl font-black tracking-tighter uppercase">{selectedOffer.poste}</h3>
                  <div className="flex items-center gap-4 mt-3 text-white/70">
                    <span className="flex items-center gap-1.5 text-sm font-bold"><MapPin size={14} /> {selectedOffer.site}</span>
                    <span className="flex items-center gap-1.5 text-sm font-bold"><Users size={14} /> {selectedOffer.candidats || 0} candidats</span>
                  </div>
                </div>
                <button onClick={() => setSelectedOffer(null)} className="p-2.5 bg-white/20 rounded-xl hover:bg-white/30 transition-all hover:rotate-90 text-white shrink-0">
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 p-8">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 space-y-6">
                  <p className="text-base font-medium text-slate-500 leading-relaxed">
                    Nous recherchons un talent qualifié pour intégrer nos équipes au département <strong className="text-slate-700">{selectedOffer.departement}</strong> basé à <strong className="text-slate-700">{selectedOffer.site}</strong>.
                  </p>

                  {selectedOffer.competences && (
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Compétences Requises</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedOffer.competences.split(',').map(s => s.trim()).filter(Boolean).map(skill => (
                          <span key={skill} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black uppercase rounded-lg">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedOffer.experience && (
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Expérience Demandée</p>
                      <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                        <Star size={14} className="text-amber-500" /> {selectedOffer.experience}
                      </p>
                    </div>
                  )}

                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
                    <FileBadge className="text-amber-600 shrink-0 mt-0.5" size={16} />
                    <p className="text-xs font-bold text-amber-700">
                      Pour postuler, munissez-vous de votre <strong>CV</strong> et idéalement d'une <strong>Lettre de Motivation</strong> au format PDF ou Word.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-slate-50 rounded-2xl p-5 space-y-4 border border-slate-100">
                    {[
                      ['Site', selectedOffer.site],
                      ['Département', selectedOffer.departement],
                      ['Contrat', selectedOffer.type],
                      ['Candidats', selectedOffer.candidats || 0],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{k}</span>
                        <span className="text-xs font-black text-slate-700">{v}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setShowApply(true)}
                    className={`w-full py-4 bg-gradient-to-r ${getDept(selectedOffer.departement).gradient} text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2`}
                  >
                    <Send size={16} /> Postuler Maintenant
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Formulaire Candidature ── */}
      {showApply && selectedOffer && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[95vh] border border-slate-100">
            
            {/* En-tête */}
            <div className="flex justify-between items-center px-8 pt-8 pb-5 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="text-xl font-black uppercase tracking-tighter text-slate-900">Postuler</h3>
                <p className="text-[10px] font-bold text-emerald-600 uppercase mt-0.5">{selectedOffer.poste} — {selectedOffer.site}</p>
              </div>
              <button onClick={() => { setShowApply(false); resetForm(); }} className="p-2.5 bg-slate-100 rounded-xl hover:rotate-90 transition-all text-slate-500">
                <X size={18} />
              </button>
            </div>

            {/* Progress Steps */}
            <div className="px-8 py-4 shrink-0 flex items-center gap-2">
              {['Identité', 'Documents', 'Message'].map((step, i) => (
                <React.Fragment key={step}>
                  <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black ${i === 0 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{i + 1}</div>
                    <span className="text-[10px] font-black uppercase text-slate-400 hidden sm:block">{step}</span>
                  </div>
                  {i < 2 && <div className="flex-1 h-px bg-slate-200"></div>}
                </React.Fragment>
              ))}
            </div>

            {/* Corps scrollable */}
            <div className="overflow-y-auto flex-1 px-8 pb-4">
              {applySuccess ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="text-emerald-600" size={40} />
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900">Candidature envoyée !</h3>
                  <p className="text-slate-400 mt-3 font-medium">Notre équipe RH examinera votre dossier et vous contactera sous peu.</p>
                </div>
              ) : (
                <form id="apply-form" onSubmit={handleApply} className="space-y-7 pt-2">

                  {/* Infos personnelles */}
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-4 flex items-center gap-2">
                      <span className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[8px]">1</span>
                      Informations personnelles
                    </p>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1.5">Nom <span className="text-red-500">*</span></label>
                          <input required value={applyForm.nom} onChange={e => setApplyForm({ ...applyForm, nom: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all" placeholder="KOUASSI" />
                        </div>
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1.5">Prénoms <span className="text-red-500">*</span></label>
                          <input required value={applyForm.prenoms} onChange={e => setApplyForm({ ...applyForm, prenoms: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all" placeholder="Yao Jean" />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1.5">Adresse Email <span className="text-red-500">*</span></label>
                        <input required type="email" value={applyForm.email} onChange={e => setApplyForm({ ...applyForm, email: e.target.value })} placeholder="votre@email.ci" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1.5">Téléphone <span className="text-red-500">*</span></label>
                        <input required value={applyForm.telephone} onChange={e => setApplyForm({ ...applyForm, telephone: e.target.value })} placeholder="+225 07 XX XX XX XX" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all" />
                      </div>
                    </div>
                  </div>

                  {/* Documents */}
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-4 flex items-center gap-2">
                      <span className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[8px]">2</span>
                      Documents de candidature
                    </p>
                    <div className="space-y-4">
                      <FileDropZone
                        label="Curriculum Vitae (CV)"
                        accept=".pdf,.doc,.docx"
                        required={true}
                        multiple={false}
                        file={cvFile}
                        onFileChange={f => setCvFile(f)}
                        onRemove={() => setCvFile(null)}
                        hint="PDF ou Word · 5 Mo max"
                      />
                      <FileDropZone
                        label="Lettre de Motivation"
                        accept=".pdf,.doc,.docx"
                        required={false}
                        multiple={false}
                        file={lmFile}
                        onFileChange={f => setLmFile(f)}
                        onRemove={() => setLmFile(null)}
                        hint="PDF ou Word · 5 Mo max"
                      />
                      <FileDropZone
                        label="Autres documents (diplômes, attestations…)"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        required={false}
                        multiple={true}
                        files={otherFiles}
                        onFileChange={newFiles => setOtherFiles(prev => [...prev, ...newFiles])}
                        onRemove={idx => setOtherFiles(prev => prev.filter((_, i) => i !== idx))}
                        hint="PDF, Word, Image · Plusieurs fichiers acceptés"
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                      <span className="w-5 h-5 bg-slate-300 text-white rounded-full flex items-center justify-center text-[8px]">3</span>
                      Message complémentaire <span className="text-[9px] bg-slate-100 px-2 py-0.5 rounded-full">Facultatif</span>
                    </p>
                    <textarea
                      rows={3}
                      value={applyForm.motivation}
                      onChange={e => setApplyForm({ ...applyForm, motivation: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-sm outline-none resize-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all"
                      placeholder="Un message à transmettre au recruteur : expériences clés, motivations, disponibilité..."
                    />
                  </div>

                  {/* Erreur */}
                  {formError && (
                    <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-2xl px-5 py-4">
                      <AlertCircle className="text-red-500 shrink-0" size={16} />
                      <p className="text-sm font-bold text-red-600">{formError}</p>
                    </div>
                  )}
                </form>
              )}
            </div>

            {/* Pied de page */}
            {!applySuccess && (
              <div className="px-8 py-5 border-t border-slate-100 shrink-0">
                <button
                  form="apply-form"
                  type="submit"
                  disabled={applyLoading}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                  {applyLoading ? 'Envoi en cours…' : 'Transmettre ma candidature'}
                </button>
                <p className="text-center text-[10px] text-slate-400 mt-3 font-medium">
                  En soumettant, vous acceptez que vos données soient traitées pour le recrutement dans le strict respect de la confidentialité.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Careers;

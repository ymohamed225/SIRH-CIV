import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import PageHeader from '../components/PageHeader';
import { Settings as SettingsIcon, Building, MapPin, Globe, Shield, Save, RefreshCw } from 'lucide-react';
import axios from 'axios';

const Settings = () => {
  const { data, loading, refreshData } = useData();
  const [formData, setFormData] = useState(data?.settings || {});
  const [saving, setSaving] = useState(false);

  if (loading) return <div className="p-10 text-center uppercase font-black text-ci-muted">Chargement des paramètres...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post('/api/sirh-data', { settings: formData });
      alert('Paramètres enregistrés avec succès');
      refreshData();
    } catch (err) {
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fadeIn">
      <PageHeader 
        title="Paramètres Système" 
        subtitle="Configuration de l'entreprise et des préférences SIRH"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
            <form onSubmit={handleSave} className="bg-white rounded-[3rem] shadow-xl border border-ci-border overflow-hidden">
                <div className="px-10 py-6 border-b border-ci-bg flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Building size={20} className="text-ci-green" />
                        <h3 className="text-xs font-black text-ci-text uppercase tracking-widest">Informations Entreprise</h3>
                    </div>
                    <button type="submit" disabled={saving} className="bg-ci-green text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-ci-greenDark transition-all flex items-center gap-2">
                        {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
                        Enregistrer
                    </button>
                </div>
                
                <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-ci-muted uppercase ml-1">Raison Sociale</label>
                        <input type="text" value={formData.companyName || ''} onChange={e => setFormData({...formData, companyName: e.target.value})} className="w-full px-6 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-ci-green/10 outline-none" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-ci-muted uppercase ml-1">N° Compte Contribuable</label>
                        <input type="text" value={formData.cc || ''} onChange={e => setFormData({...formData, cc: e.target.value})} className="w-full px-6 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-ci-green/10 outline-none" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-ci-muted uppercase ml-1">Registre de Commerce</label>
                        <input type="text" value={formData.rc || ''} onChange={e => setFormData({...formData, rc: e.target.value})} className="w-full px-6 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-ci-green/10 outline-none" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-ci-muted uppercase ml-1">N° Employeur CNPS</label>
                        <input type="text" value={formData.cnps_employer || ''} onChange={e => setFormData({...formData, cnps_employer: e.target.value})} className="w-full px-6 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-ci-green/10 outline-none" />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <label className="text-[10px] font-black text-ci-muted uppercase ml-1">Adresse du Siège</label>
                        <div className="relative">
                            <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-ci-muted" size={18} />
                            <input type="text" value={formData.address || ''} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full pl-14 pr-6 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-ci-green/10 outline-none" />
                        </div>
                    </div>
                </div>
            </form>
        </div>

        <div className="lg:col-span-4 space-y-8">
            <div className="bg-white rounded-[3rem] p-8 border border-ci-border shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                    <Globe size={20} className="text-ci-info" />
                    <h4 className="text-xs font-black text-ci-text uppercase tracking-widest">Préférences Régionales</h4>
                </div>
                <div className="space-y-4">
                    <div className="flex justify-between items-center py-3 border-b border-ci-bg">
                        <span className="text-[10px] font-black text-ci-muted uppercase">Fuseau Horaire</span>
                        <span className="text-xs font-bold text-ci-text">GMT (Abidjan)</span>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-ci-bg">
                        <span className="text-[10px] font-black text-ci-muted uppercase">Devise de Paie</span>
                        <span className="text-xs font-bold text-ci-text">F CFA (XOF)</span>
                    </div>
                </div>
            </div>

            <div className="bg-red-50 rounded-[3rem] p-8 border border-red-100">
                <div className="flex items-center gap-3 mb-6 text-ci-danger">
                    <Shield size={20} />
                    <h4 className="text-xs font-black uppercase tracking-widest">Zone de Danger</h4>
                </div>
                <p className="text-[10px] font-medium text-red-400 mb-6 leading-relaxed uppercase tracking-widest">Toute réinitialisation supprimera définitivement les données de la base SQLite.</p>
                <button className="w-full py-4 bg-white border-2 border-red-100 text-ci-danger rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-100 transition-all">Réinitialiser le Système</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

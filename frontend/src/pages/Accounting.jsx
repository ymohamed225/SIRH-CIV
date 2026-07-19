import React from 'react';
import PageHeader from '../components/PageHeader';
import { Link, Database, ShieldCheck, Code, ArrowRightLeft, CheckCircle2 } from 'lucide-react';

const Accounting = () => {
  return (
    <div className="animate-fadeIn">
      <PageHeader 
        title="API & Comptabilité" 
        subtitle="Interconnexion avec vos systèmes financiers (Sage, SAP, Odoo)"
      />

      <div className="bg-white rounded-[3rem] p-10 border border-ci-border shadow-xl mb-10">
        <div className="flex items-center gap-6 mb-10">
            <div className="w-16 h-16 bg-ci-infoLight rounded-[2rem] flex items-center justify-center text-ci-info">
                <Database size={32} />
            </div>
            <div>
                <h3 className="text-xl font-black text-ci-text tracking-tighter uppercase">Statut de la Synchronisation</h3>
                <p className="text-sm font-medium text-ci-muted">Dernier export : Aujourd'hui à 08:45</p>
            </div>
            <div className="ml-auto flex items-center gap-2 bg-ci-greenLight px-4 py-2 rounded-full text-ci-green text-[10px] font-black uppercase tracking-widest">
                <CheckCircle2 size={14} /> Service Actif
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
                <h4 className="text-xs font-black text-ci-muted uppercase tracking-[0.3em] border-b pb-4">Configuration API</h4>
                <div className="space-y-4">
                    <div className="p-6 bg-ci-bg rounded-[2rem] border border-ci-border">
                        <p className="text-[9px] font-black text-ci-muted uppercase mb-2">Clé d'accès Privée</p>
                        <div className="flex items-center justify-between">
                            <code className="text-xs font-mono font-bold text-ci-text tracking-widest">SK-SIRH-••••••••••••45X</code>
                            <button className="text-[10px] font-black text-ci-info uppercase hover:underline">Copier</button>
                        </div>
                    </div>
                    <div className="p-6 bg-ci-bg rounded-[2rem] border border-ci-border">
                        <p className="text-[9px] font-black text-ci-muted uppercase mb-2">Endpoint de Destination</p>
                        <p className="text-xs font-bold text-ci-text">https://api.compta-ci.com/v1/payroll</p>
                    </div>
                </div>
            </div>
            <div className="space-y-6">
                <h4 className="text-xs font-black text-ci-muted uppercase tracking-[0.3em] border-b pb-4">Actions Rapides</h4>
                <div className="grid grid-cols-1 gap-4">
                    <button className="w-full py-5 bg-ci-text text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-3">
                        <ArrowRightLeft size={16} /> Forcer l'exportation OD Paie
                    </button>
                    <button className="w-full py-5 bg-white border-2 border-ci-border text-ci-text rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-ci-bg transition-all flex items-center justify-center gap-3">
                        <Code size={16} /> Voir Documentation Webhook
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Accounting;

import React from 'react';
import { useData } from '../context/DataContext';
import PageHeader from '../components/PageHeader';
import { BarChart3, PieChart, TrendingDown, Users, DollarSign, Download } from 'lucide-react';

const Reports = () => {
  const { data, loading } = useData();

  if (loading) return <div className="p-10 text-center uppercase font-black text-ci-muted">Génération des rapports BI...</div>;

  const stats = [
    { title: "Coût Total Employés", value: "4.2M F", detail: "Mois en cours", color: "text-ci-green" },
    { title: "Taux de Turn-over", value: "2.1%", detail: "Année 2026", color: "text-ci-orange" },
    { title: "Moyenne Salariale", value: "340K F", detail: "Par employé", color: "text-ci-info" },
  ];

  return (
    <div className="animate-fadeIn">
      <PageHeader 
        title="Rapports & Analytics" 
        subtitle="Business Intelligence appliquée aux Ressources Humaines"
        actions={
            <button className="bg-ci-sidebar text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:opacity-90 transition-all shadow-lg flex items-center gap-2">
                <Download size={14} /> Exporter les données
            </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        {stats.map((s, i) => (
            <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-ci-border shadow-sm group hover:shadow-xl transition-all">
                <p className="text-[10px] font-black text-ci-muted uppercase tracking-[0.2em] mb-2">{s.title}</p>
                <h3 className={`text-4xl font-black ${s.color} tracking-tighter`}>{s.value}</h3>
                <p className="text-[10px] font-bold text-ci-muted uppercase mt-4">{s.detail}</p>
            </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-[3rem] p-10 border border-ci-border shadow-sm">
            <div className="flex items-center justify-between mb-10">
                <h4 className="text-xs font-black text-ci-text uppercase tracking-widest">Évolution de la Masse Salariale</h4>
                <BarChart3 size={20} className="text-ci-green" />
            </div>
            <div className="h-64 flex items-end justify-between gap-4">
                {[45, 60, 48, 75, 90, 85].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                        <div className="w-full bg-ci-greenLight rounded-t-xl group-hover:bg-ci-green transition-all" style={{ height: `${h}%` }}></div>
                        <span className="text-[9px] font-black text-ci-muted uppercase">Mois {i+1}</span>
                    </div>
                ))}
            </div>
        </div>

        <div className="bg-white rounded-[3rem] p-10 border border-ci-border shadow-sm">
            <div className="flex items-center justify-between mb-10">
                <h4 className="text-xs font-black text-ci-text uppercase tracking-widest">Répartition par Contrat</h4>
                <PieChart size={20} className="text-ci-orange" />
            </div>
            <div className="space-y-6">
                {[
                    { label: 'CDI (Contrat Indéterminé)', val: 65, color: 'bg-ci-green' },
                    { label: 'CDD (Contrat Déterminé)', val: 25, color: 'bg-ci-orange' },
                    { label: 'STAGIAIRES', val: 10, color: 'bg-ci-info' }
                ].map((item, i) => (
                    <div key={i} className="space-y-2">
                        <div className="flex justify-between text-[10px] font-black uppercase">
                            <span>{item.label}</span>
                            <span>{item.val}%</span>
                        </div>
                        <div className="h-2 bg-ci-bg rounded-full overflow-hidden">
                            <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.val}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;

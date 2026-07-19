import React from 'react';
import { useData } from '../context/DataContext';
import PageHeader from '../components/PageHeader';
import { ExternalLink } from 'lucide-react';

const Attendance = () => {
  const { data, loading } = useData();

  if (loading) return <div className="p-10 text-center">Chargement des présences...</div>;

  const today = new Date().toDateString();
  const todayRecords = (data?.attendance || []).filter(a => new Date(a.timestamp).toDateString() === today);
  const todayIn = todayRecords.filter(a => a.type === 'IN');
  const uniquePresent = new Set(todayIn.map(a => a.empId)).size;
  const totalActive = (data?.employees || []).filter(e => e.statut === 'Actif').length;

  return (
    <div className="animate-fadeIn">
      <PageHeader 
        title="Pointage & Présence" 
        subtitle="Suivi des entrées/sorties en temps réel"
        actions={
            <a href="/attendance.html" target="_blank" rel="noopener noreferrer" className="bg-ci-orange text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-orange-600 transition-all shadow-lg shadow-ci-orange/20 flex items-center gap-2">
                <ExternalLink size={14} /> Ouvrir le Terminal
            </a>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-[2rem] border border-ci-border shadow-sm">
            <p className="text-[10px] font-black text-ci-muted uppercase tracking-widest">Présents aujourd'hui</p>
            <h3 className="text-3xl font-black text-ci-green mt-2">{uniquePresent} / {totalActive || '—'}</h3>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-ci-border shadow-sm">
            <p className="text-[10px] font-black text-ci-muted uppercase tracking-widest">Pointages du jour</p>
            <h3 className="text-3xl font-black text-ci-orange mt-2">{todayRecords.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-ci-border shadow-sm">
            <p className="text-[10px] font-black text-ci-muted uppercase tracking-widest">Entrées</p>
            <h3 className="text-3xl font-black text-ci-green mt-2">{todayIn.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-ci-border shadow-sm">
            <p className="text-[10px] font-black text-ci-muted uppercase tracking-widest">Sorties</p>
            <h3 className="text-3xl font-black text-ci-info mt-2">{todayRecords.filter(a => a.type === 'OUT').length}</h3>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-ci-border overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-ci-bg/50 text-[10px] font-black uppercase tracking-widest text-ci-muted">
                    <tr>
                        <th className="px-6 py-4 text-left">Employé</th>
                        <th className="px-6 py-4 text-left">Type</th>
                        <th className="px-6 py-4 text-left">Heure</th>
                        <th className="px-6 py-4 text-left">Site</th>
                        <th className="px-6 py-4 text-right">Statut</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-ci-bg text-sm">
                    {(data?.attendance || []).slice().reverse().map((a) => (
                        <tr key={a.id} className="hover:bg-ci-bg/30 transition-colors">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${a.type === 'IN' ? 'bg-ci-green' : 'bg-ci-orange'}`}></div>
                                    <div>
                                        <p className="font-bold text-ci-text">{a.nom}</p>
                                        <p className="text-[10px] font-bold text-ci-muted uppercase">{a.matricule}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 font-black text-[10px]">
                                <span className={`px-3 py-1 rounded-full uppercase ${
                                    a.type === 'IN' ? 'bg-ci-greenLight text-ci-green' : 'bg-ci-orangeLight text-ci-orange'
                                }`}>
                                    {a.type === 'IN' ? 'Entrée' : 'Sortie'}
                                </span>
                            </td>
                            <td className="px-6 py-4 font-bold text-ci-text">
                                {new Date(a.timestamp).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className="px-6 py-4 text-ci-muted font-bold uppercase text-[10px]">
                                {a.site}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <span className="text-[10px] font-black text-ci-green uppercase bg-ci-greenLight px-2 py-0.5 rounded">Vérifié</span>
                            </td>
                        </tr>
                    ))}
                    {(data?.attendance || []).length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-6 py-12 text-center text-ci-muted font-bold italic">
                                Aucun pointage enregistré. Ouvrez le terminal pour commencer.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;

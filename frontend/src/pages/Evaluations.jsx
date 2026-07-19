import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import PageHeader from '../components/PageHeader';
import { Star, MessageCircle, Calendar, Plus, X } from 'lucide-react';
import axios from 'axios';

const Evaluations = () => {
  const { data, loading, refreshData } = useData();
  const [showModal, setShowModal] = useState(false);
  const [newEval, setNewEval] = useState({
    empId: '', periode: '2024-S1', competence: 3, rendement: 3, assiduite: 3, comportement: 3, note: 3, statut: 'Terminée', commentaire: ''
  });

  if (loading) return <div className="p-10 text-center uppercase font-black text-ci-muted">Analyse des performances...</div>;

  const getEmpName = (id) => {
    const emp = data?.employees?.find(e => e.id === parseInt(id));
    return emp ? `${emp.nom} ${emp.prenoms}` : 'Collaborateur';
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const noteGlobal = (newEval.competence + newEval.rendement + newEval.assiduite + newEval.comportement) / 4;
    try {
        await axios.post('/api/evaluations', { ...newEval, note: noteGlobal });
        setShowModal(false);
        refreshData();
        alert('Évaluation enregistrée !');
    } catch (err) {
        alert('Erreur lors de l\'enregistrement');
    }
  };

  return (
    <div className="animate-fadeIn space-y-10">
      <PageHeader 
        title="Évaluations de performance" 
        subtitle="Suivi des compétences et objectifs stratégiques"
        actions={
            <button onClick={() => setShowModal(true)} className="bg-ci-info text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg flex items-center gap-2">
                <Plus size={14} /> Nouvelle Évaluation
            </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {(data?.evaluations || []).map((ev) => (
          <div key={ev.id} className="bg-white rounded-[2.5rem] p-8 border border-ci-border shadow-sm hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-8">
                <div className="w-12 h-12 bg-ci-bg rounded-2xl flex items-center justify-center text-ci-info group-hover:rotate-6 transition-transform">
                    <Star size={24} fill={ev.note >= 4 ? "currentColor" : "none"} />
                </div>
                <span className="text-[10px] font-black text-ci-muted uppercase tracking-widest bg-ci-bg px-3 py-1 rounded-full">{ev.periode}</span>
            </div>
            
            <h4 className="text-lg font-black text-ci-text leading-tight">{getEmpName(ev.empId)}</h4>
            <p className="text-[10px] font-bold text-ci-muted uppercase mt-1 tracking-widest">Score Global</p>
            
            <div className="mt-6 flex items-end gap-2">
                <span className="text-5xl font-black text-ci-text tracking-tighter">{ev.note?.toFixed(1) || '0.0'}</span>
                <span className="text-sm font-bold text-ci-muted mb-2">/ 5.0</span>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="p-3 bg-ci-bg rounded-2xl">
                    <p className="text-[9px] font-black text-ci-muted uppercase">Compétence</p>
                    <p className="text-sm font-bold text-ci-text">{ev.competence}/5</p>
                </div>
                <div className="p-3 bg-ci-bg rounded-2xl">
                    <p className="text-[9px] font-black text-ci-muted uppercase">Assiduité</p>
                    <p className="text-sm font-bold text-ci-text">{ev.assiduite}/5</p>
                </div>
            </div>

            <div className="mt-8 pt-8 border-t border-ci-bg flex items-center justify-between">
                <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${
                    ev.statut === 'Terminée' ? 'bg-ci-greenLight text-ci-green' : 'bg-ci-orangeLight text-ci-orange'
                }`}>{ev.statut}</span>
                <button 
                  onClick={() => alert(ev.commentaire || "Aucun commentaire rédigé pour cette évaluation.")}
                  className="text-ci-info hover:text-blue-700 transition-colors"
                  title="Voir le commentaire"
                >
                    <MessageCircle size={20} />
                </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Nouvelle Évaluation */}
      {showModal && (
          <div className="fixed inset-0 bg-ci-dark/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
              <div className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl animate-scaleIn p-10 max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-black tracking-tighter uppercase text-ci-info">Nouvelle Évaluation</h3>
                    <button onClick={() => setShowModal(false)} className="p-2 bg-ci-bg rounded-xl hover:rotate-90 transition-all"><X /></button>
                  </div>
                  <form onSubmit={handleCreate} className="space-y-6">
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase ml-1">Collaborateur</label>
                          <select required value={newEval.empId} onChange={e => setNewEval({...newEval, empId: e.target.value})} className="w-full px-6 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold outline-none">
                              <option value="">Sélectionner un employé...</option>
                              {data.employees.map(e => (
                                  <option key={e.id} value={e.id}>{e.nom} {e.prenoms}</option>
                              ))}
                          </select>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        {['competence', 'rendement', 'assiduite', 'comportement'].map(field => (
                            <div key={field} className="space-y-2">
                                <label className="text-[10px] font-black uppercase ml-1">{field}</label>
                                <input type="number" min="1" max="5" required value={newEval[field]} onChange={e => setNewEval({...newEval, [field]: parseInt(e.target.value)})} className="w-full px-6 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold outline-none" />
                            </div>
                        ))}
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase ml-1">Commentaire Stratégique</label>
                          <textarea rows="3" value={newEval.commentaire} onChange={e => setNewEval({...newEval, commentaire: e.target.value})} className="w-full px-6 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold outline-none" placeholder="Points forts, axes d'amélioration..."></textarea>
                      </div>
                      <button type="submit" className="w-full py-5 bg-ci-info text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-600 transition-all">Enregistrer l'évaluation</button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Evaluations;

import React, { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import PageHeader from '../components/PageHeader';
import { 
  Briefcase, Users, XCircle, Plus, Search, Filter, ArrowUpRight, 
  CheckCircle2, Trash2, X, BrainCircuit, Target, SlidersHorizontal, 
  Trophy, AlertTriangle, UserCheck, Mail, Phone, Calendar, Building,
  Award, FileText, Sparkles, UserPlus, Send, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const PROFILE_KEYWORDS = {
  'Comptabilité': ['comptable', 'comptabilite', 'finance', 'paie', 'fiscal', 'audit', 'facture', 'tresorerie', 'sage', 'excel', 'bilan'],
  'Sécurité': ['securite', 'agent', 'surveillance', 'gardiennage', 'controle', 'incendie', 'secourisme', 'discipline', 'ronde'],
  'BTP': ['btp', 'chantier', 'chef', 'construction', 'travaux', 'maconnerie', 'plans', 'equipe', 'ouvrage', 'genie civil'],
  'Pédagogie': ['professeur', 'enseignement', 'pedagogie', 'classe', 'francais', 'eleves', 'formation', 'education', 'programme'],
  'Direction': ['direction', 'assistant', 'secretariat', 'administration', 'coordination', 'planning', 'reporting', 'organisation'],
  default: ['experience', 'competence', 'formation', 'certification', 'motivation', 'responsable', 'equipe']
};

const normalizeText = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const unique = (items) => [...new Set(items.filter(Boolean))];

const tokenizeCriteria = (value = '') =>
  unique(
    normalizeText(value)
      .split(/[\s,;./|()\n\r-]+/)
      .map((word) => word.trim())
      .filter((word) => word.length >= 3)
  );

const extractYears = (value = '') => {
  const text = normalizeText(value);
  const matches = [...text.matchAll(/(\d+)\s*(ans|annees|an|year|years)/g)];
  return matches.length ? Math.max(...matches.map((match) => Number(match[1]) || 0)) : 0;
};

const getOfferForApp = (app, offers) => offers.find((offer) => Number(offer.id) === Number(app.offerId));

const buildAtsProfile = (app, offer) => {
  const targetText = normalizeText(`${offer?.poste || ''} ${offer?.departement || ''} ${offer?.competences || ''} ${offer?.experience || ''} ${offer?.criteres || ''}`);
  const candidateText = normalizeText(`${app.motivation || ''} ${app.nom || ''} ${app.prenoms || ''}`);
  const posteKeywords = unique((targetText.match(/[a-z0-9]{4,}/g) || []).slice(0, 8));
  const sectorKeywords = PROFILE_KEYWORDS[offer?.departement] || PROFILE_KEYWORDS.default;
  const skillKeywords = tokenizeCriteria(offer?.competences || '');
  const criteriaKeywords = tokenizeCriteria(offer?.criteres || '');
  const requiredYears = extractYears(offer?.experience || '');
  const candidateYears = extractYears(app.motivation || '');
  const matchedPoste = posteKeywords.filter((keyword) => candidateText.includes(keyword));
  const matchedSector = sectorKeywords.filter((keyword) => candidateText.includes(keyword));
  const matchedSkills = skillKeywords.filter((keyword) => candidateText.includes(keyword));
  const matchedCriteria = criteriaKeywords.filter((keyword) => candidateText.includes(keyword));
  const motivationLength = normalizeText(app.motivation || '').length;
  const hasCv = Boolean(app.cv);
  const hasLm = Boolean(app.lm);
  const hasContact = Boolean(app.email && app.telephone);
  const experienceMatch = requiredYears === 0 ? 0 : candidateYears >= requiredYears ? 12 : candidateYears > 0 ? 6 : 0;

  const score =
    Math.min(24, matchedSkills.length * 8) +
    Math.min(18, matchedCriteria.length * 6) +
    Math.min(18, matchedPoste.length * 6) +
    Math.min(14, matchedSector.length * 4) +
    experienceMatch +
    (motivationLength > 420 ? 12 : motivationLength > 180 ? 8 : motivationLength > 60 ? 4 : 0) +
    (hasCv ? 8 : 0) +
    (hasLm ? 3 : 0) +
    (hasContact ? 3 : 0);

  const cappedScore = Math.min(100, Math.round(score));
  const level = cappedScore >= 75 ? 'best' : cappedScore >= 50 ? 'medium' : 'low';
  const label = cappedScore >= 75 ? 'Meilleur profil' : cappedScore >= 50 ? 'Profil moyen' : 'À compléter';
  const color = cappedScore >= 75 ? 'text-ci-green bg-ci-greenLight border-ci-green/20' : cappedScore >= 50 ? 'text-amber-700 bg-amber-50 border-amber-200' : 'text-red-600 bg-red-50 border-red-200';

  const strengths = [
    hasCv && 'CV fourni',
    hasLm && 'Lettre de motivation jointe',
    hasContact && 'Contact complet',
    matchedSkills.length > 0 && `Compétences: ${matchedSkills.slice(0, 4).join(', ')}`,
    matchedCriteria.length > 0 && `Critères: ${matchedCriteria.slice(0, 3).join(', ')}`,
    experienceMatch === 12 && `${candidateYears} ans d'expérience détectés`,
    matchedPoste.length > 0 && `Correspondance poste: ${matchedPoste.slice(0, 3).join(', ')}`,
    matchedSector.length > 0 && `Signaux métier: ${matchedSector.slice(0, 3).join(', ')}`,
    motivationLength > 180 && 'Motivation détaillée'
  ].filter(Boolean);

  const gaps = [
    !hasCv && 'CV manquant',
    !hasLm && 'Lettre de motivation absente',
    !hasContact && 'Coordonnées incomplètes',
    skillKeywords.length > 0 && matchedSkills.length === 0 && 'Compétences clés non détectées',
    criteriaKeywords.length > 0 && matchedCriteria.length === 0 && 'Critères additionnels non détectés',
    requiredYears > 0 && candidateYears < requiredYears && `Expérience demandée: ${requiredYears} ans`,
    matchedPoste.length === 0 && 'Peu de mots-clés liés au poste',
    matchedSector.length === 0 && 'Peu de signaux métier détectés',
    motivationLength <= 60 && 'Motivation trop courte'
  ].filter(Boolean);

  return { score: cappedScore, level, label, color, strengths, gaps, matchedPoste, matchedSector, matchedSkills, matchedCriteria, requiredYears, candidateYears };
};

const STAGE_COLORS = {
  'Nouveau': 'bg-blue-50 text-blue-700 border-blue-200',
  'En étude': 'bg-purple-50 text-purple-700 border-purple-200',
  'Entretien': 'bg-amber-50 text-amber-700 border-amber-200',
  'Retenu': 'bg-ci-greenLight text-ci-green border-ci-green/30',
  'Rejeté': 'bg-red-50 text-red-600 border-red-200'
};

const Recruitment = () => {
  const { data, loading, refreshData } = useData();
  const [view, setView] = useState('offers');
  const [showModal, setShowModal] = useState(false);
  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  
  const emptyOffer = { poste: '', departement: 'Direction', site: 'abidjan', type: 'CDI', competences: '', experience: '', criteres: '', dateFin: '' };
  const [newOffer, setNewOffer] = useState(emptyOffer);

  const emptyCandidate = { offerId: '', nom: '', prenoms: '', email: '', telephone: '', motivation: '', statut: 'Nouveau' };
  const [newCandidate, setNewCandidate] = useState(emptyCandidate);

  const [searchTerm, setSearchTerm] = useState('');
  const [offerSearchTerm, setOfferSearchTerm] = useState('');
  const [selectedOfferFilter, setSelectedOfferFilter] = useState('all');
  const [atsLevelFilter, setAtsLevelFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');

  const scoredApplications = useMemo(() => {
    return (data.applications || [])
      .map((app) => {
        const offer = getOfferForApp(app, data.recruitment || []);
        return { ...app, offer, ats: buildAtsProfile(app, offer) };
      })
      .sort((a, b) => b.ats.score - a.ats.score || new Date(b.date) - new Date(a.date));
  }, [data.applications, data.recruitment]);

  const filteredApplications = scoredApplications.filter((app) => {
    const haystack = normalizeText(`${app.nom} ${app.prenoms} ${app.email} ${app.offer?.poste || ''} ${app.motivation || ''}`);
    const matchesSearch = haystack.includes(normalizeText(searchTerm));
    const matchesOffer = selectedOfferFilter === 'all' || Number(app.offerId) === Number(selectedOfferFilter);
    const matchesLevel = atsLevelFilter === 'all' || app.ats.level === atsLevelFilter;
    const matchesStage = stageFilter === 'all' || (app.statut || 'Nouveau') === stageFilter;
    return matchesSearch && matchesOffer && matchesLevel && matchesStage;
  });

  const filteredOffers = (data.recruitment || []).filter((offer) => {
    const haystack = normalizeText(`${offer.poste} ${offer.departement} ${offer.site} ${offer.type}`);
    return haystack.includes(normalizeText(offerSearchTerm));
  });

  const stats = useMemo(() => {
    const offers = data.recruitment || [];
    const apps = data.applications || [];
    const activeOffers = offers.filter((r) => r.statut === 'Ouvert').length;
    const closedOffers = offers.filter((r) => r.statut === 'Clôturé').length;
    const totalApps = apps.length;
    const retainedApps = apps.filter((a) => a.statut === 'Retenu').length;
    const avgAts = scoredApplications.length
      ? Math.round(scoredApplications.reduce((sum, app) => sum + app.ats.score, 0) / scoredApplications.length)
      : 0;

    return { activeOffers, closedOffers, totalApps, retainedApps, avgAts };
  }, [data.recruitment, data.applications, scoredApplications]);

  const atsStats = {
    best: scoredApplications.filter((app) => app.ats.level === 'best').length,
    medium: scoredApplications.filter((app) => app.ats.level === 'medium').length,
    low: scoredApplications.filter((app) => app.ats.level === 'low').length,
  };

  if (loading) return <div className="p-10 text-center uppercase font-black tracking-widest text-ci-muted animate-pulse">Initialisation du portail carrières...</div>;

  const handlePublish = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/recruitment', newOffer);
      setShowModal(false);
      refreshData();
      setNewOffer(emptyOffer);
      alert('Offre publiée avec succès !');
    } catch (err) {
      alert('Erreur lors de la publication');
    }
  };

  const handleAddCandidateManual = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/applications', {
        ...newCandidate,
        date: new Date().toISOString().split('T')[0]
      });
      setShowCandidateModal(false);
      refreshData();
      setNewCandidate(emptyCandidate);
      alert('Candidature ajoutée avec succès !');
    } catch (err) {
      alert('Erreur lors de l\'ajout de la candidature');
    }
  };

  const handleDeleteOffer = async (id) => {
    if (window.confirm('Supprimer cette offre ?')) {
      try {
        await axios.delete(`/api/recruitment/${id}`);
        refreshData();
      } catch (err) {
        alert('Erreur lors de la suppression');
      }
    }
  };

  const handleUpdateOfferStatus = async (id, status) => {
    try {
      await axios.patch(`/api/recruitment/${id}`, { statut: status });
      refreshData();
    } catch (err) {
      alert('Erreur lors de la mise à jour de l\'offre');
    }
  };

  const handleUpdateAppStatus = async (id, status) => {
    try {
      await axios.patch(`/api/applications/${id}`, { statut: status });
      if (selectedApp && selectedApp.id === id) {
        setSelectedApp((prev) => ({ ...prev, statut: status }));
      }
      refreshData();
    } catch (err) {
      alert('Erreur lors de la mise à jour du statut candidat');
    }
  };

  const handleDeleteApplication = async (id) => {
    if (window.confirm('Supprimer cette candidature ?')) {
      try {
        await axios.delete(`/api/applications/${id}`);
        if (selectedApp?.id === id) setSelectedApp(null);
        refreshData();
      } catch (err) {
        alert('Erreur lors de la suppression');
      }
    }
  };

  const handleConvertToEmployee = async (app) => {
    if (window.confirm(`Convertir le candidat ${app.nom} ${app.prenoms} en Employé actif ?`)) {
      try {
        const nextMatricule = `EMP${String(Math.floor(100 + Math.random() * 900))}`;
        await axios.post('/api/employees', {
          matricule: nextMatricule,
          nom: app.nom,
          prenoms: app.prenoms,
          poste: app.offer?.poste || 'Nouvelle Recrue',
          departement: app.offer?.departement || 'Direction',
          site: app.offer?.site || 'Abidjan',
          type: app.offer?.type || 'CDI',
          dateEmbauche: new Date().toISOString().split('T')[0],
          salaireBase: 150000,
          sexe: 'M',
          telephone: app.telephone || '',
          email: app.email,
          statut: 'Actif',
          compteActif: 1
        });
        
        await handleUpdateAppStatus(app.id, 'Retenu');
        alert(`Le candidat ${app.nom} ${app.prenoms} a été embauché avec le matricule ${nextMatricule} !`);
      } catch (err) {
        alert(err.response?.data?.error || 'Erreur lors de la conversion en employé');
      }
    }
  };

  return (
    <div className="animate-fadeIn space-y-8 pb-12">
      <PageHeader 
        title="Talent Acquisition & Recrutement" 
        subtitle="Gestion des offres d'emploi, scoring ATS intelligent et pipeline de recrutement"
        actions={
          <div className="flex flex-wrap gap-3">
            <div className="bg-white p-1 rounded-2xl border border-ci-border flex shadow-sm">
              <button 
                onClick={() => setView('offers')}
                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-2 ${view === 'offers' ? 'bg-ci-sidebar text-white shadow-lg' : 'text-ci-muted hover:bg-ci-bg'}`}
              >
                <Briefcase size={14} /> Offres ({data.recruitment?.length || 0})
              </button>
              <button 
                onClick={() => setView('applications')}
                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-2 ${view === 'applications' ? 'bg-ci-sidebar text-white shadow-lg' : 'text-ci-muted hover:bg-ci-bg'}`}
              >
                <Users size={14} /> Candidatures ({data.applications?.length || 0})
              </button>
            </div>
            <button 
              onClick={() => setShowCandidateModal(true)} 
              className="bg-white text-ci-sidebar border border-ci-border px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-ci-bg transition-all shadow-sm flex items-center gap-2"
            >
              <UserPlus size={14} className="text-ci-green" /> Ajout Candidat
            </button>
            <button 
              onClick={() => setShowModal(true)} 
              className="bg-ci-green text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-ci-greenDark transition-all shadow-lg flex items-center gap-2"
            >
              <Plus size={14} /> Publier une Offre
            </button>
          </div>
        }
      />

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-[2rem] border border-ci-border shadow-sm hover:shadow-md transition-all flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-50 text-ci-green rounded-2xl flex items-center justify-center shrink-0">
            <Briefcase size={26} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-ci-muted">Offres Ouvertes</p>
            <h3 className="text-2xl font-black text-ci-text mt-1">{stats.activeOffers} <span className="text-xs font-bold text-ci-muted">/ {data.recruitment?.length || 0}</span></h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-ci-border shadow-sm hover:shadow-md transition-all flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
            <Users size={26} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-ci-muted">Candidatures Reçues</p>
            <h3 className="text-2xl font-black text-ci-text mt-1">{stats.totalApps}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-ci-border shadow-sm hover:shadow-md transition-all flex items-center gap-4">
          <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shrink-0">
            <BrainCircuit size={26} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-ci-muted">Score ATS Moyen</p>
            <h3 className="text-2xl font-black text-ci-text mt-1">{stats.avgAts}%</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-ci-border shadow-sm hover:shadow-md transition-all flex items-center gap-4">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
            <UserCheck size={26} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-ci-muted">Recrutés / Retenus</p>
            <h3 className="text-2xl font-black text-ci-text mt-1">{stats.retainedApps}</h3>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === 'offers' ? (
          <motion.div key="offers" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
            
            {/* Filter Bar for Offers */}
            <div className="bg-white p-4 rounded-2xl border border-ci-border shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative w-full sm:w-80">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ci-muted" />
                <input
                  value={offerSearchTerm}
                  onChange={(e) => setOfferSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-ci-bg rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-ci-green/20"
                  placeholder="Rechercher une offre par poste, département..."
                />
              </div>
              <div className="text-xs font-black uppercase text-ci-muted tracking-wider">
                {filteredOffers.length} offre(s) répertoriée(s)
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-xl border border-ci-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-ci-bg/60 text-[10px] font-black uppercase tracking-widest text-ci-muted border-b border-ci-border">
                    <tr>
                      <th className="px-8 py-5 text-left">Poste & Localisation</th>
                      <th className="px-8 py-5 text-left">Département</th>
                      <th className="px-8 py-5 text-center">Candidats</th>
                      <th className="px-8 py-5 text-left">Statut Offre</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ci-bg">
                    {filteredOffers.map((r) => (
                      <tr key={r.id} className="hover:bg-ci-bg/30 transition-colors group">
                        <td className="px-8 py-6">
                          <p className="text-sm font-black text-ci-text uppercase tracking-tight">{r.poste}</p>
                          <p className="text-[10px] font-bold text-ci-muted uppercase mt-1 flex items-center gap-2">
                            <span>ID OFF-{r.id}</span> • <span>{r.site}</span> • <span className="text-ci-green font-black">{r.type}</span>
                          </p>
                          {r.dateFin && (
                            <p className="text-[9px] font-bold text-amber-600 mt-1">Date limite: {new Date(r.dateFin).toLocaleDateString('fr-FR')}</p>
                          )}
                          {(r.competences || r.experience || r.criteres) && (
                            <div className="mt-3 flex flex-wrap gap-1.5 max-w-xl">
                              {r.experience && <span className="text-[9px] font-black uppercase bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md border border-amber-200">{r.experience}</span>}
                              {tokenizeCriteria(r.competences).slice(0, 4).map((skill) => (
                                <span key={skill} className="text-[9px] font-black uppercase bg-ci-greenLight text-ci-green px-2 py-0.5 rounded-md border border-ci-green/20">{skill}</span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-[10px] font-black text-ci-sidebar bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-lg uppercase">{r.departement}</span>
                        </td>
                        <td className="px-8 py-6 text-center">
                          <button
                            onClick={() => {
                              setSelectedOfferFilter(r.id);
                              setView('applications');
                            }}
                            className="inline-flex items-center gap-2 px-3.5 py-2 bg-ci-bg hover:bg-ci-greenLight hover:text-ci-green rounded-xl transition-all font-black text-xs text-ci-text"
                          >
                            <Users size={14} className="text-ci-green" />
                            <span>{r.candidats || 0} candidat(s)</span>
                          </button>
                        </td>
                        <td className="px-8 py-6">
                          <select
                            value={r.statut}
                            onChange={(e) => handleUpdateOfferStatus(r.id, e.target.value)}
                            className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border outline-none cursor-pointer ${
                              r.statut === 'Ouvert' ? 'bg-ci-greenLight text-ci-green border-ci-green/30' : 'bg-ci-bg text-ci-muted border-ci-border'
                            }`}
                          >
                            <option value="Ouvert">Ouvert</option>
                            <option value="Clôturé">Clôturé</option>
                          </select>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => {
                                setNewCandidate({ ...emptyCandidate, offerId: r.id });
                                setShowCandidateModal(true);
                              }}
                              title="Ajouter un candidat à cette offre"
                              className="p-2.5 bg-ci-bg text-ci-green rounded-xl hover:bg-ci-greenLight transition-all shadow-sm flex items-center gap-1 text-[10px] font-black uppercase"
                            >
                              <UserPlus size={15} /> + Candidat
                            </button>
                            <button 
                              onClick={() => handleDeleteOffer(r.id)} 
                              title="Supprimer l'offre"
                              className="p-2.5 bg-ci-bg text-ci-danger rounded-xl hover:bg-red-50 transition-all shadow-sm"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredOffers.length === 0 && (
                      <tr>
                        <td colSpan="5" className="py-12 text-center text-ci-muted text-xs font-black uppercase tracking-widest">
                          Aucune offre d'emploi trouvée
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="apps" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            
            {/* ATS Intelligence Header Banner */}
            <section className="bg-white rounded-[2rem] border border-ci-border shadow-sm overflow-hidden">
              <div className="p-6 lg:p-8 border-b border-ci-bg flex flex-col xl:flex-row xl:items-center gap-6 justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-ci-sidebar text-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg">
                    <BrainCircuit size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-ci-text uppercase tracking-tight">Analyseur ATS & Pipeline Candidats</h3>
                    <p className="text-xs font-bold text-ci-muted mt-1 max-w-2xl">
                      Classement algorithmique des CV et suivi dynamique des étapes de recrutement (Nouveau ➔ Entretien ➔ Retenu).
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 min-w-0 xl:min-w-[450px]">
                  {[
                    ['Top profils', atsStats.best, 'text-ci-green bg-ci-greenLight', <Trophy size={16} />],
                    ['Profils moyens', atsStats.medium, 'text-amber-700 bg-amber-50', <Target size={16} />],
                    ['À compléter', atsStats.low, 'text-red-600 bg-red-50', <AlertTriangle size={16} />],
                  ].map(([label, value, color, icon]) => (
                    <div key={label} className="bg-ci-bg rounded-2xl px-4 py-3 border border-ci-border">
                      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md w-fit ${color}`}>{icon}<span className="text-[9px] font-black uppercase tracking-wider">{label}</span></div>
                      <p className="text-xl font-black text-ci-text mt-1">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Filters */}
              <div className="p-6 lg:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ci-muted" />
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-ci-bg rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-ci-green/20"
                    placeholder="Rechercher nom, email, motivation..."
                  />
                </div>

                <div className="relative">
                  <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ci-muted" />
                  <select
                    value={selectedOfferFilter}
                    onChange={(e) => setSelectedOfferFilter(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-ci-bg rounded-2xl text-xs font-black outline-none appearance-none cursor-pointer"
                  >
                    <option value="all">Tous les postes</option>
                    {(data.recruitment || []).map((offer) => (
                      <option key={offer.id} value={offer.id}>{offer.poste}</option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <SlidersHorizontal size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ci-muted" />
                  <select
                    value={atsLevelFilter}
                    onChange={(e) => setAtsLevelFilter(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-ci-bg rounded-2xl text-xs font-black outline-none appearance-none cursor-pointer"
                  >
                    <option value="all">Tous niveaux ATS</option>
                    <option value="best">Meilleur profil (75%+)</option>
                    <option value="medium">Profil moyen (50%-74%)</option>
                    <option value="low">À compléter (&lt;50%)</option>
                  </select>
                </div>

                <div className="relative">
                  <UserCheck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ci-muted" />
                  <select
                    value={stageFilter}
                    onChange={(e) => setStageFilter(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-ci-bg rounded-2xl text-xs font-black outline-none appearance-none cursor-pointer"
                  >
                    <option value="all">Toutes étapes Pipeline</option>
                    <option value="Nouveau">Nouveau</option>
                    <option value="En étude">En étude</option>
                    <option value="Entretien">Entretien</option>
                    <option value="Retenu">Retenu (Embauché)</option>
                    <option value="Rejeté">Rejeté</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Candidate Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredApplications.map((app) => (
                <div key={app.id} className="bg-white p-6 rounded-[2rem] border border-ci-border shadow-sm hover:shadow-xl transition-all group relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-ci-green opacity-5 rounded-bl-[4rem] -mr-8 -mt-8 pointer-events-none"></div>

                  <div>
                    {/* Header Card */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="w-13 h-13 bg-ci-bg rounded-2xl flex items-center justify-center font-black text-ci-green text-xl group-hover:scale-105 transition-transform shrink-0 border border-ci-border">
                        {app.nom?.[0]}{app.prenoms?.[0]}
                      </div>
                      <div className="text-right flex flex-col items-end">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${app.ats.color}`}>
                          <CheckCircle2 size={12} /> {app.ats.label}
                        </div>
                        <span className="text-[9px] font-bold text-ci-muted uppercase mt-1.5">Postulé le {new Date(app.date).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Candidate Name & Target Job */}
                    <div className="flex items-end justify-between gap-4 mb-4">
                      <div>
                        <h4 className="text-base font-black text-ci-text leading-tight">{app.nom} {app.prenoms}</h4>
                        <p className="text-[10px] font-bold text-ci-green uppercase mt-1 tracking-wider">{app.offer?.poste || 'Poste non assigné'}</p>
                      </div>
                      <div className="w-16 h-16 rounded-2xl bg-ci-bg border border-ci-border flex flex-col items-center justify-center shrink-0">
                        <span className="text-xl font-black text-ci-sidebar">{app.ats.score}</span>
                        <span className="text-[8px] font-black text-ci-muted uppercase">ATS Score</span>
                      </div>
                    </div>

                    {/* Pipeline Stage Select Pill */}
                    <div className="mb-4">
                      <label className="text-[8px] font-black uppercase text-ci-muted tracking-wider block mb-1">Étape du recrutement</label>
                      <select
                        value={app.statut || 'Nouveau'}
                        onChange={(e) => handleUpdateAppStatus(app.id, e.target.value)}
                        className={`w-full px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border outline-none cursor-pointer ${STAGE_COLORS[app.statut || 'Nouveau']}`}
                      >
                        <option value="Nouveau">Nouveau</option>
                        <option value="En étude">En étude</option>
                        <option value="Entretien">Entretien</option>
                        <option value="Retenu">Retenu (Embauché)</option>
                        <option value="Rejeté">Rejeté</option>
                      </select>
                    </div>

                    {/* ATS Score Progress Bar */}
                    <div>
                      <div className="h-2 bg-ci-bg rounded-full overflow-hidden">
                        <div className={`${app.ats.score >= 75 ? 'bg-ci-green' : app.ats.score >= 50 ? 'bg-amber-500' : 'bg-red-400'} h-full rounded-full transition-all duration-500`} style={{ width: `${app.ats.score}%` }}></div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(app.ats.strengths.length ? app.ats.strengths : app.ats.gaps).slice(0, 3).map((item) => (
                          <span key={item} className="text-[8px] font-black uppercase bg-ci-bg text-ci-muted px-2 py-0.5 rounded-md border border-ci-border">{item}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="mt-6 flex items-center justify-between pt-4 border-t border-ci-bg gap-2">
                    <button 
                      onClick={() => setSelectedApp(app)}
                      className="text-[10px] font-black text-ci-sidebar uppercase tracking-wider hover:text-ci-green flex items-center gap-1.5 transition-colors"
                    >
                      <Briefcase size={14} /> Voir analyse ATS
                    </button>
                    
                    <div className="flex gap-1.5">
                      {app.statut !== 'Retenu' && (
                        <button
                          onClick={() => handleConvertToEmployee(app)}
                          title="Convertir en Employé"
                          className="p-2 bg-ci-greenLight text-ci-green rounded-xl hover:bg-ci-green hover:text-white transition-all text-[10px] font-black uppercase flex items-center gap-1"
                        >
                          <UserCheck size={14} /> Embaucher
                        </button>
                      )}
                      <button 
                        onClick={() => handleDeleteApplication(app.id)}
                        title="Supprimer candidature"
                        className="p-2 bg-ci-bg text-ci-danger rounded-xl hover:bg-red-50 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredApplications.length === 0 && (
              <div className="py-20 text-center bg-white rounded-[2rem] border-2 border-dashed border-ci-border">
                <p className="text-ci-muted font-black uppercase tracking-widest text-xs">Aucune candidature ne correspond aux filtres sélectionnés</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Publier une Offre */}
      {showModal && (
        <div className="fixed inset-0 bg-ci-dark/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl shadow-2xl animate-scaleIn p-8 max-h-[92vh] overflow-y-auto border border-ci-border">
            <div className="flex justify-between items-center mb-8 border-b border-ci-bg pb-4">
              <div>
                <h3 className="text-2xl font-black tracking-tighter uppercase text-ci-sidebar">Publier une Nouvelle Offre</h3>
                <p className="text-xs font-bold text-ci-muted mt-1">Renseignez les compétences requises pour activer le scoring ATS automatique.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 bg-ci-bg rounded-xl hover:rotate-90 transition-all text-ci-muted"><X size={20} /></button>
            </div>
            
            <form onSubmit={handlePublish} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Intitulé du Poste *</label>
                <input type="text" required value={newOffer.poste} onChange={e => setNewOffer({...newOffer, poste: e.target.value})} className="w-full px-5 py-3.5 bg-ci-bg border border-ci-border rounded-2xl text-xs font-bold focus:ring-2 focus:ring-ci-green/20 outline-none" placeholder="Ex: Comptable Senior, Agent de Sécurité..." />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Département</label>
                  <select value={newOffer.departement} onChange={e => setNewOffer({...newOffer, departement: e.target.value})} className="w-full px-5 py-3.5 bg-ci-bg border border-ci-border rounded-2xl text-xs font-black outline-none">
                    <option>Direction</option>
                    <option>Comptabilité</option>
                    <option>Sécurité</option>
                    <option>BTP</option>
                    <option>Pédagogie</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Type de Contrat</label>
                  <select value={newOffer.type} onChange={e => setNewOffer({...newOffer, type: e.target.value})} className="w-full px-5 py-3.5 bg-ci-bg border border-ci-border rounded-2xl text-xs font-black outline-none">
                    <option>CDI</option>
                    <option>CDD</option>
                    <option>Stage</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Site / Localisation</label>
                  <select value={newOffer.site} onChange={e => setNewOffer({...newOffer, site: e.target.value})} className="w-full px-5 py-3.5 bg-ci-bg border border-ci-border rounded-2xl text-xs font-black outline-none">
                    <option value="abidjan">Abidjan - Plateau</option>
                    <option value="yopougon">Yopougon</option>
                    <option value="cocody">Cocody</option>
                    <option value="bouake">Bouaké</option>
                    <option value="sanpedro">San Pedro</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Date limite de candidature</label>
                  <input type="date" value={newOffer.dateFin} onChange={e => setNewOffer({...newOffer, dateFin: e.target.value})} className="w-full px-5 py-3.5 bg-ci-bg border border-ci-border rounded-2xl text-xs font-bold outline-none" />
                </div>
              </div>

              <div className="bg-ci-sidebar text-white rounded-3xl p-6 space-y-4 shadow-lg">
                <div className="flex items-start gap-3">
                  <BrainCircuit size={22} className="text-ci-green shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider">Critéres de Scoring ATS Intelligent</p>
                    <p className="text-[10px] font-bold text-white/60 mt-0.5">Ces mots-clés permettent d'évaluer automatiquement le score d'adéquation des candidats.</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-white/70 ml-1">Compétences clés recherchées *</label>
                  <textarea
                    required
                    rows={2}
                    value={newOffer.competences}
                    onChange={e => setNewOffer({...newOffer, competences: e.target.value})}
                    className="w-full px-4 py-3 bg-white/10 border border-white/15 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-ci-green/30 placeholder:text-white/30 resize-none"
                    placeholder="Ex: Paie, Fiscalité, Excel, Bilan, Sage SAARI"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-white/70 ml-1">Expérience demandée *</label>
                    <input
                      required
                      value={newOffer.experience}
                      onChange={e => setNewOffer({...newOffer, experience: e.target.value})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/15 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-ci-green/30 placeholder:text-white/30"
                      placeholder="Ex: 3 ans minimum"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-white/70 ml-1">Critères prioritaires</label>
                    <input
                      value={newOffer.criteres}
                      onChange={e => setNewOffer({...newOffer, criteres: e.target.value})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/15 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-ci-green/30 placeholder:text-white/30"
                      placeholder="Ex: Disponibilité immédiate, BTS"
                    />
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full py-4 bg-ci-green text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-ci-green/20 hover:bg-ci-greenDark transition-all">
                Publier l'annonce d'emploi
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ajout Candidat Manuel */}
      {showCandidateModal && (
        <div className="fixed inset-0 bg-ci-dark/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-lg shadow-2xl animate-scaleIn p-8 max-h-[92vh] overflow-y-auto border border-ci-border">
            <div className="flex justify-between items-center mb-6 border-b border-ci-bg pb-4">
              <div>
                <h3 className="text-xl font-black tracking-tighter uppercase text-ci-sidebar">Saisir un Candidat</h3>
                <p className="text-xs font-bold text-ci-muted mt-0.5">Ajout manuel d'une candidature reçue par e-mail ou courrier.</p>
              </div>
              <button onClick={() => setShowCandidateModal(false)} className="p-2 bg-ci-bg rounded-xl hover:rotate-90 transition-all text-ci-muted"><X size={18} /></button>
            </div>

            <form onSubmit={handleAddCandidateManual} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Offre Visée *</label>
                <select 
                  required 
                  value={newCandidate.offerId} 
                  onChange={e => setNewCandidate({...newCandidate, offerId: e.target.value})} 
                  className="w-full px-4 py-3 bg-ci-bg border border-ci-border rounded-xl text-xs font-black outline-none"
                >
                  <option value="">Sélectionner l'offre d'emploi...</option>
                  {(data.recruitment || []).map(r => (
                    <option key={r.id} value={r.id}>{r.poste} ({r.site})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Nom *</label>
                  <input type="text" required value={newCandidate.nom} onChange={e => setNewCandidate({...newCandidate, nom: e.target.value})} className="w-full px-4 py-3 bg-ci-bg border border-ci-border rounded-xl text-xs font-bold outline-none" placeholder="Ex: KOUASSI" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Prénoms *</label>
                  <input type="text" required value={newCandidate.prenoms} onChange={e => setNewCandidate({...newCandidate, prenoms: e.target.value})} className="w-full px-4 py-3 bg-ci-bg border border-ci-border rounded-xl text-xs font-bold outline-none" placeholder="Ex: Yao Jean" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Adresse Email *</label>
                  <input type="email" required value={newCandidate.email} onChange={e => setNewCandidate({...newCandidate, email: e.target.value})} className="w-full px-4 py-3 bg-ci-bg border border-ci-border rounded-xl text-xs font-bold outline-none" placeholder="jean@email.ci" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Téléphone</label>
                  <input type="text" value={newCandidate.telephone} onChange={e => setNewCandidate({...newCandidate, telephone: e.target.value})} className="w-full px-4 py-3 bg-ci-bg border border-ci-border rounded-xl text-xs font-bold outline-none" placeholder="+225 07 00 00 00" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-ci-muted ml-1">Lettre de motivation / Synthèse du profil</label>
                <textarea 
                  rows={3} 
                  value={newCandidate.motivation} 
                  onChange={e => setNewCandidate({...newCandidate, motivation: e.target.value})} 
                  className="w-full px-4 py-3 bg-ci-bg border border-ci-border rounded-xl text-xs font-bold outline-none resize-none" 
                  placeholder="Décrivez l'expérience, les compétences clés et les motivations du candidat..."
                />
              </div>

              <button type="submit" className="w-full py-4 bg-ci-green text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:bg-ci-greenDark transition-all">
                Enregistrer la candidature
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Détails & Analyse ATS Candidature */}
      {selectedApp && (
        <div className="fixed inset-0 bg-ci-dark/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl animate-scaleIn p-8 max-h-[92vh] overflow-y-auto border border-ci-border">
            <div className="flex justify-between items-center mb-6 border-b border-ci-bg pb-4">
              <div>
                <h3 className="text-xl font-black tracking-tighter uppercase text-ci-sidebar">Fiche Candidat & Scoring ATS</h3>
                <p className="text-xs font-bold text-ci-muted mt-0.5">Diagnostic détaillé et mise à jour de l'étape RH</p>
              </div>
              <button onClick={() => setSelectedApp(null)} className="p-2 bg-ci-bg rounded-xl hover:rotate-90 transition-all text-ci-muted"><X size={20} /></button>
            </div>
            
            <div className="space-y-5">
              {/* Header Info */}
              <div className="flex items-center gap-4 bg-ci-bg p-5 rounded-2xl border border-ci-border">
                <div className="w-16 h-16 bg-ci-sidebar text-white rounded-2xl flex items-center justify-center font-black text-2xl shrink-0 shadow-md">
                  {selectedApp.nom[0]}{selectedApp.prenoms[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-lg font-black text-ci-text leading-tight truncate">{selectedApp.nom} {selectedApp.prenoms}</h4>
                  <p className="text-xs font-bold text-ci-green uppercase mt-0.5 truncate">{selectedApp.offer?.poste || 'Poste non renseigné'}</p>
                  <p className="text-[10px] text-ci-muted font-semibold mt-1">Candidature reçue le {new Date(selectedApp.date).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>

              {/* Direct Contacts */}
              <div className="grid grid-cols-2 gap-3">
                <a href={`tel:${selectedApp.telephone}`} className="p-3 bg-ci-bg hover:bg-emerald-50 hover:border-ci-green/30 border border-ci-border rounded-xl transition-all flex items-center gap-3">
                  <Phone size={16} className="text-ci-green shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[8px] font-black text-ci-muted uppercase">Téléphone</p>
                    <p className="text-xs font-bold text-ci-text truncate">{selectedApp.telephone || 'Non renseigné'}</p>
                  </div>
                </a>
                <a href={`mailto:${selectedApp.email}`} className="p-3 bg-ci-bg hover:bg-blue-50 hover:border-blue-200 border border-ci-border rounded-xl transition-all flex items-center gap-3">
                  <Mail size={16} className="text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[8px] font-black text-ci-muted uppercase">Adresse Email</p>
                    <p className="text-xs font-bold text-ci-text truncate">{selectedApp.email}</p>
                  </div>
                </a>
              </div>

              {/* Pipeline Status Selector */}
              <div className="p-4 bg-ci-bg rounded-2xl border border-ci-border">
                <p className="text-[10px] font-black text-ci-muted uppercase mb-2">Avancement du Candidat (Pipeline)</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {['Nouveau', 'En étude', 'Entretien', 'Retenu', 'Rejeté'].map((st) => (
                    <button
                      key={st}
                      onClick={() => handleUpdateAppStatus(selectedApp.id, st)}
                      className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${
                        (selectedApp.statut || 'Nouveau') === st 
                          ? STAGE_COLORS[st] + ' shadow-sm scale-105' 
                          : 'bg-white text-ci-muted border-ci-border hover:bg-ci-bg'
                      }`}
                    >
                      {st === 'Retenu' ? '✓ Retenu' : st}
                    </button>
                  ))}
                </div>
              </div>

              {/* ATS Box */}
              <div className="bg-ci-sidebar text-white rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Synthèse Scoring ATS</p>
                    <h4 className="text-xl font-black uppercase tracking-tight text-ci-green">{selectedApp.ats?.label || 'Non analysé'}</h4>
                  </div>
                  <div className="w-18 h-18 bg-white/10 border border-white/15 rounded-2xl flex flex-col items-center justify-center p-2">
                    <span className="text-2xl font-black text-white">{selectedApp.ats?.score || 0}</span>
                    <span className="text-[8px] font-black uppercase text-white/50">sur 100</span>
                  </div>
                </div>

                <div className="h-2 bg-white/10 rounded-full overflow-hidden mt-4">
                  <div className="h-full bg-ci-green rounded-full transition-all duration-500" style={{ width: `${selectedApp.ats?.score || 0}%` }}></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-white/50 mb-1.5">Points Forts Détectés</p>
                    <div className="space-y-1.5">
                      {(selectedApp.ats?.strengths?.length ? selectedApp.ats.strengths : ['Aucun signal fort spécifique']).map((item) => (
                        <p key={item} className="text-[10px] font-bold bg-white/10 rounded-lg px-2.5 py-1.5">{item}</p>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-white/50 mb-1.5">Axe de Vigilance</p>
                    <div className="space-y-1.5">
                      {(selectedApp.ats?.gaps?.length ? selectedApp.ats.gaps : ['Dossier complet et fluide']).map((item) => (
                        <p key={item} className="text-[10px] font-bold bg-white/10 rounded-lg px-2.5 py-1.5">{item}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Motivation */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-black uppercase text-ci-muted ml-1">Motivation & Contenu de la Candidature</p>
                <div className="w-full px-5 py-4 bg-ci-bg rounded-2xl text-xs font-medium text-ci-text leading-relaxed text-justify max-h-36 overflow-y-auto border border-ci-border">
                  {selectedApp.motivation || "Le candidat n'a pas rédigé de texte spécifique."}
                </div>
              </div>

              {/* Hiring Action Button */}
              <div className="pt-2 flex gap-3">
                <button
                  onClick={() => handleConvertToEmployee(selectedApp)}
                  className="flex-1 py-3.5 bg-ci-green text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg hover:bg-ci-greenDark transition-all flex items-center justify-center gap-2"
                >
                  <UserCheck size={16} /> Embaucher & Convertir en Employé
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Recruitment;

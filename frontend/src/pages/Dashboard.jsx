import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import PageHeader from '../components/PageHeader';
import { Users, Palmtree, Banknote, UserPlus, TrendingUp, Calendar, Clock, CheckCircle2, AlertCircle, Plus, FileText, AlertOctagon, ArrowRight, ShieldAlert, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { calculateDetailedPaie } from '../utils/payrollCalc';
import { getIvorianHoliday } from '../utils/holidays';

const Dashboard = () => {
  const { data, loading } = useData();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-10 h-10 border-4 border-ci-green border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // 1. Calculations & General Metrics
  const activeEmployees = (data?.employees || []).filter(e => e.statut === 'Actif');
  
  // Accumulated Payroll Details
  const payrollTotals = activeEmployees.reduce((acc, emp) => {
    const p = calculateDetailedPaie(emp, 0);
    const dgi = p.itsNet + p.taxesPatronalesDetails.itsPatronal + 
                p.taxesPatronalesDetails.taxeApprentissage + 
                p.taxesPatronalesDetails.fdfp;
    const cnps = p.cnpsSalarial + p.cnpsPatronal;

    return {
      net: acc.net + p.netAPayer,
      brut: acc.brut + p.brutTotal,
      dgi: acc.dgi + dgi,
      cnps: acc.cnps + cnps,
      totalCost: acc.totalCost + p.brutTotal + p.cnpsPatronal + p.taxesPatronalesDetails.totalTaxesPatronales
    };
  }, { net: 0, brut: 0, dgi: 0, cnps: 0, totalCost: 0 });

  const formatCurrency = (val) => {
    return val >= 1000000
      ? `${(val / 1000000).toFixed(2)}M F`
      : `${new Intl.NumberFormat('fr-FR').format(val)} F`;
  };

  // 2. Disciplinary Alerts (Conformity 48h)
  const pendingDEs = (data?.disciplinaryActions || []).filter(act => act.statut === 'En attente de réponse');
  const criticalDEs = pendingDEs.filter(act => {
    const deDate = new Date(act.dateEmission);
    const currentDate = new Date('2026-07-19'); // Local Time Simulated Date
    const diffTime = Math.abs(currentDate - deDate);
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    return diffHours >= 48; // Delays exceeding or equal 48 hours are critical
  });

  // 3. Upcoming Ivorian Holidays Scanner (next 90 days)
  const getUpcomingHolidays = () => {
    const list = [];
    const current = new Date('2026-07-19'); // Local time simulation
    for (let i = 0; i < 90; i++) {
      const nextDay = new Date(current);
      nextDay.setDate(current.getDate() + i);
      const holiday = getIvorianHoliday(nextDay);
      if (holiday) {
        const dateKey = nextDay.toISOString().split('T')[0];
        if (!list.some(h => h.dateKey === dateKey)) {
          list.push({
            dateKey,
            dateStr: nextDay.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }),
            label: holiday.label,
            daysRemaining: i
          });
        }
      }
    }
    return list.slice(0, 3);
  };
  const upcomingHolidays = getUpcomingHolidays();

  const expiringContracts = (data?.contracts || []).filter(c => {
    if (!c.fin) return false;
    const fin = new Date(c.fin);
    const in30Days = new Date();
    in30Days.setDate(in30Days.getDate() + 30);
    return fin <= in30Days && c.statut === 'Actif';
  }).slice(0, 3);

  // Stats cards configuration
  const stats = [
    { 
      icon: <Users size={22} />, 
      title: 'Effectif Total', 
      value: (data?.employees || []).length, 
      color: 'text-ci-green', 
      bg: 'bg-ci-greenLight', 
      trend: `${activeEmployees.length} actifs` 
    },
    { 
      icon: <Palmtree size={22} />, 
      title: 'En Congés', 
      value: (data?.employees || []).filter(e => e.statut === 'En congé').length, 
      color: 'text-ci-orange', 
      bg: 'bg-ci-orangeLight', 
      trend: `${(data?.leaves || []).filter(l => l.statut === 'En attente').length} en attente` 
    },
    { 
      icon: <Banknote size={22} />, 
      title: 'Charges Globales', 
      value: formatCurrency(payrollTotals.totalCost), 
      color: 'text-blue-600', 
      bg: 'bg-blue-50', 
      trend: `Net: ${formatCurrency(payrollTotals.net)}` 
    },
    { 
      icon: <AlertOctagon size={22} />, 
      title: 'Dossiers Disciplinaires', 
      value: pendingDEs.length, 
      color: 'text-ci-danger', 
      bg: 'bg-red-50', 
      trend: `${criticalDEs.length} retards (>48h)` 
    },
  ];

  const quickActions = [
    { label: 'Nouvel Employé', icon: <Plus size={16} />, color: 'bg-ci-green', path: '/employees' },
    { label: 'Calculer Paie', icon: <Banknote size={16} />, color: 'bg-ci-sidebar', path: '/payroll' },
    { label: 'Valider Congés', icon: <CheckCircle2 size={16} />, color: 'bg-ci-orange', path: '/leaves' },
    { label: 'Sanctions / D.E.', icon: <ShieldAlert size={16} />, color: 'bg-ci-danger', path: '/disciplinary' },
  ];

  // SVG Chart calculation parameters
  const chartTotal = payrollTotals.net + payrollTotals.dgi + payrollTotals.cnps;
  const netPercent = chartTotal > 0 ? (payrollTotals.net / chartTotal) * 100 : 0;
  const dgiPercent = chartTotal > 0 ? (payrollTotals.dgi / chartTotal) * 100 : 0;
  const cnpsPercent = chartTotal > 0 ? (payrollTotals.cnps / chartTotal) * 100 : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
      <PageHeader 
        title="RH Pulse" 
        subtitle="Tableau de bord stratégique - SIRH Côte d'Ivoire"
        actions={
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-ci-border shadow-sm">
            <span className="w-2.5 h-2.5 bg-ci-green rounded-full animate-ping"></span>
            <span className="text-[10px] font-black uppercase tracking-widest text-ci-text">Conformité DGI / CNPS Active</span>
          </div>
        }
      />

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-8 rounded-[2.5rem] border border-ci-border shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} opacity-20 rounded-bl-[4rem] -mr-8 -mt-8 transition-transform group-hover:scale-110`}></div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
                {stat.icon}
              </div>
              <span className={`text-[9px] font-black px-2 py-1 rounded-lg uppercase ${
                stat.color === 'text-ci-danger' && criticalDEs.length > 0 ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-ci-bg text-ci-muted'
              }`}>{stat.trend}</span>
            </div>
            <p className="text-[10px] font-black text-ci-muted uppercase tracking-[0.2em]">{stat.title}</p>
            <h3 className="text-3xl font-black text-ci-text mt-1 tracking-tighter">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Critical Alert Banner for Disciplinary conformity */}
      {criticalDEs.length > 0 && (
        <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-[2rem] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-red-600 text-white rounded-2xl">
              <AlertCircle size={20} />
            </div>
            <div>
              <h4 className="text-sm font-black text-red-900 uppercase">Alerte Conformité Légale : Réponses en Retard (48h)</h4>
              <p className="text-xs font-bold text-red-700 mt-1">Vous avez {criticalDEs.length} procédure(s) disciplinaire(s) où le salarié n'a pas répondu dans le délai légal de 48 heures.</p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/disciplinary')}
            className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-md self-start md:self-auto flex items-center gap-2"
          >
            Gérer les D.E. <ArrowRight size={14}/>
          </button>
        </div>
      )}

      {/* Main Charts & Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Charges répartition & Jours Fériés */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Social & Fiscal cost breakdown */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-ci-border shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-7 space-y-6">
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-ci-text">Météo Fiscale & Sociale (Mensuelle)</h3>
                <p className="text-[10px] font-bold text-ci-muted mt-1 uppercase">Répartition des coûts salariaux & charges patronales</p>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-ci-green">Net à Payer (Salariés)</span>
                    <span className="font-mono">{formatCurrency(payrollTotals.net)} ({netPercent.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-ci-green" style={{ width: `${netPercent}%` }}></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-ci-orange">Impôts & Taxes DGI (Etat 301)</span>
                    <span className="font-mono">{formatCurrency(payrollTotals.dgi)} ({dgiPercent.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-ci-orange" style={{ width: `${dgiPercent}%` }}></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-blue-600">Cotisations CNPS (DISA)</span>
                    <span className="font-mono">{formatCurrency(payrollTotals.cnps)} ({cnpsPercent.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600" style={{ width: `${cnpsPercent}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* SVG Donut Visual */}
            <div className="md:col-span-5 flex flex-col items-center justify-center border-l border-ci-bg pl-0 md:pl-8">
              <div className="relative w-36 h-36">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                  
                  {/* Net circle */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#009E49" strokeWidth="3" 
                          strokeDasharray={`${netPercent} ${100 - netPercent}`} 
                          strokeDashoffset="0" />
                          
                  {/* DGI circle */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#F77F00" strokeWidth="3" 
                          strokeDasharray={`${dgiPercent} ${100 - dgiPercent}`} 
                          strokeDashoffset={-netPercent} />
                          
                  {/* CNPS circle */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#2563eb" strokeWidth="3" 
                          strokeDasharray={`${cnpsPercent} ${100 - cnpsPercent}`} 
                          strokeDashoffset={-(netPercent + dgiPercent)} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-[9px] font-black text-ci-muted uppercase">Coût Total</p>
                  <p className="text-sm font-black text-ci-text leading-none mt-1">{formatCurrency(chartTotal)}</p>
                </div>
              </div>
              <div className="flex gap-4 mt-6 text-[10px] font-black">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-ci-green"></span> NET</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-ci-orange"></span> DGI</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span> CNPS</span>
              </div>
            </div>
          </div>

          {/* Upcoming Holiday Schedule & Contract alerts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Côte d'Ivoire Jours Fériés Widget */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-ci-border shadow-sm space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-ci-bg">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-ci-text">Fériés Nationaux à Venir</h4>
                  <p className="text-[9px] font-bold text-ci-muted uppercase mt-0.5">Calendrier opérationnel CI</p>
                </div>
                <Calendar size={20} className="text-ci-orange" />
              </div>
              <div className="space-y-4">
                {upcomingHolidays.map((h, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-ci-bg rounded-2xl hover:scale-[1.02] transition-transform">
                    <div>
                      <p className="text-xs font-black text-ci-text uppercase tracking-tight">{h.label}</p>
                      <p className="text-[10px] font-bold text-ci-muted mt-0.5">{h.dateStr}</p>
                    </div>
                    <span className="px-3 py-1 bg-ci-orangeLight text-ci-orange rounded-xl text-[9px] font-black uppercase">
                      dans {h.daysRemaining} j
                    </span>
                  </div>
                ))}
                {upcomingHolidays.length === 0 && (
                  <p className="text-xs font-bold text-ci-muted italic">Aucun jour férié dans les 90 prochains jours.</p>
                )}
              </div>
            </div>

            {/* Expiring Contracts warning */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-ci-border shadow-sm space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-ci-bg">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-ci-text">Fins de Contrat (CDD/Stage)</h4>
                  <p className="text-[9px] font-bold text-ci-muted uppercase mt-0.5">Renouvellements ou départs sous 30j</p>
                </div>
                <FileText size={20} className="text-blue-600" />
              </div>
              <div className="space-y-4">
                {expiringContracts.length > 0 ? expiringContracts.map(c => {
                  const emp = (data?.employees || []).find(e => e.id === c.empId);
                  return (
                    <div key={c.id} className="flex justify-between items-center p-3 bg-ci-bg rounded-2xl">
                      <div>
                        <p className="text-xs font-black text-ci-text uppercase tracking-tight">{emp ? `${emp.nom} ${emp.prenoms}` : 'Collaborateur'}</p>
                        <p className="text-[10px] font-bold text-ci-muted mt-0.5">Contrat {c.type} • Expire le {c.fin}</p>
                      </div>
                      <button 
                        onClick={() => navigate('/contracts')} 
                        className="p-2 bg-white hover:bg-ci-sidebar hover:text-white rounded-xl shadow-sm text-ci-text transition-colors"
                      >
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  );
                }) : (
                  <div className="p-8 text-center text-ci-muted font-bold italic border border-dashed border-ci-border rounded-2xl">
                    Aucun contrat n'arrive à expiration
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Right column: Quick links & Recent Activity */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Quick Actions Panel */}
          <div className="bg-ci-sidebar rounded-[2.5rem] p-8 text-white shadow-xl">
            <h3 className="text-xs font-black uppercase tracking-widest mb-8 opacity-60">Actions Express</h3>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, i) => (
                <button 
                  key={i} 
                  onClick={() => navigate(action.path)}
                  className="flex flex-col items-center justify-center p-4 bg-white/5 rounded-3xl hover:bg-white/10 transition-all border border-white/5 group"
                >
                  <div className={`w-10 h-10 ${action.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg`}>
                    {action.icon}
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-tight text-center">{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Leave approvals highlight */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-ci-border shadow-sm space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-ci-bg">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-ci-text">Absences Récentes / À Venir</h4>
                <p className="text-[9px] font-bold text-ci-muted uppercase mt-0.5">Demandes de congés approuvées</p>
              </div>
              <Palmtree size={20} className="text-ci-green" />
            </div>
            <div className="space-y-4">
              {(data?.leaves || []).filter(l => l.statut === 'Approuvé').slice(0, 3).map(l => {
                const emp = (data?.employees || []).find(e => e.id === l.empId);
                return (
                  <div key={l.id} className="p-3 bg-ci-bg rounded-2xl flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-ci-greenLight text-ci-green flex items-center justify-center font-black text-xs">
                      {l.duree}j
                    </div>
                    <div>
                      <p className="text-xs font-black text-ci-text uppercase tracking-tight">{emp ? `${emp.nom} ${emp.prenoms}` : 'Collaborateur'}</p>
                      <p className="text-[9px] font-bold text-ci-muted mt-0.5">Du {l.debut} au {l.fin}</p>
                    </div>
                  </div>
                );
              })}
              {(data?.leaves || []).filter(l => l.statut === 'Approuvé').length === 0 && (
                <p className="text-xs font-bold text-ci-muted italic text-center py-4">Aucun congé approuvé dans la liste</p>
              )}
            </div>
          </div>

          {/* Recent clock ins */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-ci-border shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-widest text-ci-text mb-8">Derniers Pointages</h3>
            <div className="space-y-8">
              {(data?.attendance || []).slice(-4).reverse().map((a, i) => (
                <div key={i} className="flex items-start gap-4 relative group">
                  {i < 3 && <div className="absolute left-[19px] top-10 bottom-[-20px] w-px bg-ci-bg"></div>}
                  <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center border-2 ${a.type === 'IN' ? 'bg-ci-greenLight border-ci-green text-ci-green' : 'bg-ci-orangeLight border-ci-orange text-ci-orange'} z-10 transition-transform group-hover:scale-110`}>
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ci-text leading-tight">{a.nom}</p>
                    <p className="text-[10px] font-bold text-ci-muted mt-1 uppercase tracking-wider">
                      {a.type === 'IN' ? 'Entrée' : 'Sortie'} • {new Date(a.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Lock, ChevronRight, User, UserCog } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);

    try {
      const res = await axios.post('/api/auth/login', { email: username, password });
      login(res.data);
      setLoading(false);
      if (res.data.role === 'admin' || res.data.role === 'assistant') {
        navigate('/');
      } else {
        navigate('/portal');
      }
    } catch (error) {
      setErr(error.response?.data?.error || "Erreur de connexion");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center p-4 relative overflow-hidden">
      {/* Decorative Gradients */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-ci-green/5 rounded-full blur-3xl -mr-48 -mt-48"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-ci-orange/5 rounded-full blur-3xl -ml-48 -mb-48"></div>

      <div className="max-w-md w-full mx-auto space-y-8 relative z-10">
        <div className="text-center">
            <div className="inline-flex p-5 rounded-[2.5rem] bg-white shadow-2xl mb-6">
                <div className="w-16 h-16 bg-gradient-ci rounded-3xl flex items-center justify-center shadow-lg">
                    <ShieldCheck className="text-white" size={32} />
                </div>
            </div>
            <h1 className="text-4xl font-black text-ci-text tracking-tighter">SIRH <span className="text-ci-green">CI</span></h1>
            <p className="text-ci-muted text-xs font-bold uppercase tracking-[0.2em] mt-2">Accès Sécurisé</p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl p-8 border border-white">
            <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-ci-text uppercase tracking-widest ml-1">Identifiant</label>
                    <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-ci-muted group-focus-within:text-ci-green transition-colors" size={18} />
                        <input 
                            type="text" required value={username} onChange={(e) => setUsername(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-ci-green/10 transition-all outline-none"
                            placeholder="votre@email.ci"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-ci-text uppercase tracking-widest ml-1">Mot de passe</label>
                    <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-ci-muted group-focus-within:text-ci-orange transition-colors" size={18} />
                        <input 
                            type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-ci-bg border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-ci-orange/10 transition-all outline-none"
                            placeholder="••••••••"
                        />
                    </div>
                </div>

                {err && (
                    <div className="bg-red-50 text-ci-danger p-3 rounded-xl text-[10px] font-black uppercase tracking-widest border border-red-100 flex items-center gap-2 animate-shake">
                        <ShieldCheck size={14} />
                        {err}
                    </div>
                )}

                <button 
                    disabled={loading}
                    type="submit" 
                    className="w-full py-5 bg-ci-text text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-black transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                >
                    {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (
                        <><span>Connexion</span><ChevronRight size={18} /></>
                    )}
                </button>
            </form>

            <div className="mt-10 pt-8 border-t border-ci-bg">
                <p className="text-[9px] font-black text-ci-muted uppercase tracking-[0.2em] text-center mb-6">Profils de démonstration</p>
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => { setUsername('admin@sirh.ci'); setPassword('admin123'); }} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-ci-bg transition-all text-left group">
                        <div className="w-10 h-10 bg-ci-greenLight rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <UserCog className="text-ci-green" size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase leading-none">RH Admin</p>
                            <p className="text-[8px] font-bold text-ci-muted mt-1">Accès total</p>
                        </div>
                    </button>
                    <button onClick={() => { setUsername('employe@sirh.ci'); setPassword('employe'); }} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-ci-bg transition-all text-left group">
                        <div className="w-10 h-10 bg-ci-orangeLight rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <User className="text-ci-orange" size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase leading-none">Employé</p>
                            <p className="text-[8px] font-bold text-ci-muted mt-1">Mon Espace</p>
                        </div>
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

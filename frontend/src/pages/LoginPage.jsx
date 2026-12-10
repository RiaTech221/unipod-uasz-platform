import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import UniPodLogo from '../components/UniPodLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Email ou mot de passe incorrect');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white grid grid-cols-1 lg:grid-cols-12">
      {/* Panneau gauche : Vidéo d'atelier plein cadre + dégradé bleu océan */}
      <div className="relative lg:col-span-6 bg-[#16426B] text-white px-8 py-8 sm:px-12 sm:py-12 flex flex-col justify-between overflow-hidden min-h-[280px] lg:min-h-screen">
        <video
          src="/photos/video-1.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#16426B]/90 via-[#18517A]/50 to-[#13667A]/25" />

        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white backdrop-blur-sm transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Retour
          </Link>
        </div>

        <div className="relative z-10 my-10 lg:my-0 space-y-4">
          <UniPodLogo light />
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight max-w-md">
            Espace de suivi des prototypes.
          </h1>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-xs text-slate-300 font-medium">
          <span>Smart MED BOX</span>
          <span className="w-1 h-1 rounded-full bg-teal-400" />
          <span>Smart AGRO Station</span>
        </div>
      </div>

      {/* Panneau droit : Formulaire éditorial sobre */}
      <div className="lg:col-span-6 flex items-center justify-center px-6 py-12 sm:px-12 bg-white">
        <div className="w-full max-w-sm space-y-7 animate-fade-up">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#16426B] tracking-tight">
              Connexion
            </h2>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email
              </label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-[#081624] absolute left-3.5 top-1/2 -translate-y-1/2 transition" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.com"
                  className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-[#081624] transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mot de passe
              </label>
              <div className="relative group">
                <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#081624] absolute left-3.5 top-1/2 -translate-y-1/2 transition" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-[#081624] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#16426B] to-[#13667A] hover:opacity-95 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60"
            >
              <span>{submitting ? 'Connexion...' : 'Se connecter'}</span>
              {!submitting && (
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

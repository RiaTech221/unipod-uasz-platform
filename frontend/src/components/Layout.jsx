import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  BookOpen,
  FolderKanban,
  Globe,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import UniPodLogo from './UniPodLogo';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Tableau de bord', short: 'Bord', icon: LayoutDashboard, show: true },
    {
      to: '/participants',
      label: 'Équipe & Répartition',
      short: 'Équipe',
      icon: Users,
      show: user?.role === 'ADMIN',
    },
    {
      to: '/projets-admin',
      label: 'Projets & Annonces',
      short: 'Projets',
      icon: FolderKanban,
      show: user?.role === 'ADMIN',
    },
    {
      to: '/rapport-quotidien',
      label: 'Rapport quotidien',
      short: 'Rapport',
      icon: ClipboardCheck,
      show: user?.role === 'ADMIN' || user?.role === 'CHEF_GROUPE',
    },
    {
      to: '/restitution',
      label: 'Restitution',
      short: 'Article',
      icon: BookOpen,
      show: true,
    },
    {
      to: '/public',
      label: 'Page publique',
      short: 'Public',
      icon: Globe,
      show: true,
    },
  ].filter((i) => i.show);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F9FB]">
      {/* Desktop Sidebar en dégradé bleu océan lumineux */}
      <aside className="hidden md:flex md:w-[248px] md:flex-col bg-gradient-to-b from-[#16426B] via-[#18517A] to-[#13667A] text-white sticky top-0 h-screen shrink-0 no-print shadow-lg">
        <div className="px-5 h-16 flex items-center border-b border-white/15">
          <Link to="/">
            <UniPodLogo light />
          </Link>
        </div>

        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all ${
                    isActive
                      ? 'bg-white/20 text-white border border-white/25 shadow-sm'
                      : 'text-sky-100/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/15">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile Top Header en dégradé bleu océan */}
      <header className="md:hidden sticky top-0 z-30 bg-gradient-to-r from-[#16426B] to-[#13667A] text-white px-4 py-3 flex items-center justify-between shadow-sm no-print">
        <Link to="/">
          <UniPodLogo light />
        </Link>

        <button
          onClick={handleLogout}
          aria-label="Déconnexion"
          className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="max-w-6xl mx-auto px-4 py-5 md:px-8 md:py-7">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex justify-around py-1.5 px-1 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] no-print">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold transition ${
                  isActive ? 'text-teal-700 bg-teal-50' : 'text-slate-500'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.short}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

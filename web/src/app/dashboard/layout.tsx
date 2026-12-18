"use client";

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, Dumbbell, Settings,
  LogOut, Menu, X, ChevronRight, CreditCard
} from 'lucide-react';

import { API_URL } from '@/config/api';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string; avatar_url?: string } | null>(null);
  const [alunosCount, setAlunosCount] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('fit_token');
    if (!token) { router.push('/'); return; }

    const refreshUser = () => {
      const userData = localStorage.getItem('user');
      if (userData) setUser(JSON.parse(userData));
    };

    refreshUser();

    // Fetch alunos count for badge
    const userData = localStorage.getItem('user');
    const u = JSON.parse(userData || '{}');
    const personalId = u.personal?.id;
    if (personalId && token) {
      fetch(`${API_URL}/alunos?personal_id=${personalId}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => r.ok ? r.json() : []).then(data => setAlunosCount(data.length)).catch(() => { });
    }

    window.addEventListener('user-updated', refreshUser);
    return () => window.removeEventListener('user-updated', refreshUser);
  }, [router]);

  const mainNav = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Planos', href: '/dashboard/planos', icon: CreditCard },
  ];

  const alunosNav = [
    { name: 'Meus Alunos', href: '/dashboard/alunos', icon: Users, badge: alunosCount },
    { name: 'Treinos', href: '/dashboard/treinos', icon: Dumbbell },
  ];

  const handleLogout = () => {
    localStorage.removeItem('fit_token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const NavItem = ({ item, onClick }: { item: any; onClick?: () => void }) => {
    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
    const Icon = item.icon;
    return (
      <button
        onClick={() => { router.push(item.href); onClick?.(); }}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${isActive
            ? 'bg-brand/15 text-brand border border-brand/20'
            : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
          }`}
      >
        <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-brand' : ''}`} />
        <span className="flex-1 text-left">{item.name}</span>
        {item.badge !== null && item.badge !== undefined && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isActive ? 'bg-brand/30 text-brand' : 'bg-white/10 text-slate-400'}`}>
            {item.badge}
          </span>
        )}
        {isActive && <ChevronRight className="w-3 h-3 opacity-50" />}
      </button>
    );
  };

  if (!user) return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center">
      <div className="w-8 h-8 border-t-2 border-brand rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="flex h-screen bg-[#020617] text-slate-100 overflow-hidden">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-white/5 bg-[#090e1a]/80 backdrop-blur-xl relative z-20">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-gradient-to-br from-brand to-accent rounded-lg shadow-lg shadow-brand/20">
              <Dumbbell className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Fit<span className="gradient-text">Pro</span>
            </span>
          </div>
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
          {/* Visão Geral */}
          <div>
            <p className="px-3 mb-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest">Visão Geral</p>
            <div className="space-y-1">
              {mainNav.map(item => <NavItem key={item.href} item={item} />)}
            </div>
          </div>

          {/* Gestão */}
          <div>
            <p className="px-3 mb-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest">Gestão</p>
            <div className="space-y-1">
              {alunosNav.map(item => <NavItem key={item.href} item={item} />)}
            </div>
          </div>
        </div>

        {/* User Footer */}
        <div className="p-3 border-t border-white/5 space-y-1">
          <button
            onClick={() => router.push('/dashboard/perfil')}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg bg-white/[0.02] border border-white/5 mb-2 hover:bg-white/5 transition-colors group"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand/30 to-accent/30 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
              <img
                src={user.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-semibold text-slate-200 truncate group-hover:text-brand transition-colors">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">Personal Trainer</p>
            </div>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors border border-transparent"
          >
            <LogOut className="w-4 h-4" />
            Sair da Conta
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative min-w-0">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand/3 blur-[180px] rounded-full pointer-events-none" />

        {/* Mobile Header */}
        <header className="md:hidden h-16 border-b border-white/5 flex items-center justify-between px-4 bg-[#020617]/80 backdrop-blur-md z-30">
          <div className="flex items-center gap-2">
            <div className="p-1 bg-gradient-to-br from-brand to-accent rounded">
              <Dumbbell className="text-white w-4 h-4" />
            </div>
            <span className="font-bold">FitPro</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
            {isMobileMenuOpen ? <X className="w-6 h-6 text-slate-300" /> : <Menu className="w-6 h-6 text-slate-300" />}
          </button>
        </header>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 top-16 bg-[#020617] z-30 border-t border-white/5 p-4 flex flex-col gap-1">
            {[...mainNav, ...alunosNav].map(item => (
              <NavItem key={item.href} item={item} onClick={() => setIsMobileMenuOpen(false)} />
            ))}
            <button onClick={handleLogout} className="mt-auto flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-400">
              <LogOut className="w-5 h-5" />Sair
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 md:p-8 z-10">
          {children}
        </div>
      </main>
    </div>
  );
}

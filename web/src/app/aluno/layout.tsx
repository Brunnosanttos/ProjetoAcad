"use client";

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Dumbbell, Apple, 
  TrendingUp, LogOut, Menu, X, User as UserIcon
} from 'lucide-react';

export default function AlunoLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('fit_token');
    if (!token) { router.push('/'); return; }
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsed = JSON.parse(userData);
      if (parsed.type !== 'ALUNO') {
        router.push('/dashboard');
        return;
      }
      setUser(parsed);
    }
  }, [router]);

  const navItems = [
    { name: 'Início', href: '/aluno', icon: LayoutDashboard },
    { name: 'Meu Treino', href: '/aluno/treino', icon: Dumbbell },
    { name: 'Minha Dieta', href: '/aluno/dieta', icon: Apple },
    { name: 'Evolução', href: '/aluno/evolucao', icon: TrendingUp },
  ];

  const handleLogout = () => {
    localStorage.removeItem('fit_token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (!user) return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center">
      <div className="w-8 h-8 border-t-2 border-brand rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col">
      {/* Header */}
      <header className="h-20 border-b border-white/5 bg-[#090e1a]/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand rounded-xl">
            <Dumbbell className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Área do <span className="text-brand">Aluno</span></h1>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          {navItems.map((item) => (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                pathname === item.href ? 'bg-brand/10 text-brand' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.name}
            </button>
          ))}
          <div className="w-px h-6 bg-white/10 mx-2" />
          <button onClick={handleLogout} className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </nav>

        {/* Mobile Toggle */}
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden p-2">
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-20 bg-[#020617] z-40 p-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="space-y-2">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => { router.push(item.href); setIsMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-lg font-semibold transition-all ${
                  pathname === item.href ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'bg-white/5 text-slate-400'
                }`}
              >
                <item.icon className="w-6 h-6" />
                {item.name}
              </button>
            ))}
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-lg font-semibold text-red-400 bg-red-500/5 mt-8"
            >
              <LogOut className="w-6 h-6" /> Sair da Conta
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-8">
        {children}
      </main>

      {/* Footer Nav (Mobile only - optional but nice) */}
      <div className="md:hidden h-20 border-t border-white/5 bg-[#090e1a]/80 backdrop-blur-xl flex items-center justify-around px-2 sticky bottom-0 z-50">
        {navItems.map((item) => (
          <button
            key={item.href}
            onClick={() => router.push(item.href)}
            className={`flex flex-col items-center gap-1 transition-all ${
              pathname === item.href ? 'text-brand' : 'text-slate-500'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase">{item.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

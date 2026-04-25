"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dumbbell, ArrowRight, ActivitySquare, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError(false);
    
    try {
      const res = await fetch('http://localhost:3001/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('fit_token', data.access_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (data.user.type === 'ALUNO') {
          router.push('/aluno');
        } else {
          router.push('/dashboard');
        }
      } else {
        setLoginError(true);
      }
    } catch (err) {
      console.error(err);
      setLoginError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex relative overflow-hidden text-slate-100">
      
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-brand/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-accent/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
      
      {/* Left/Main Login Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 z-10">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="flex items-center gap-3 mb-10">
            <div className="p-3 bg-gradient-to-br from-brand to-accent rounded-xl shadow-lg shadow-brand/20">
              <Dumbbell className="text-white w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Fit<span className="gradient-text">Pro</span>
            </h1>
          </div>
          
          <div className="mb-10">
            <h2 className="text-3xl font-semibold mb-2">Bem-vindo de volta</h2>
            <p className="text-slate-400">Entre na plataforma de elite para Personal Trainers.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">E-mail</label>
              <input 
                type="email" 
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                  setLoginError(false);
                }}
                required
                className={`w-full bg-slate-900 border ${loginError ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-800 focus:border-brand focus:ring-brand'} rounded-xl px-4 py-3 outline-none focus:ring-1 transition-all text-slate-100 placeholder-slate-600`}
                placeholder="personal@elite.com.br"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-300">Senha</label>
                <Link href="/esqueceu-senha" className="text-brand text-sm hover:text-brand-dark transition-colors">Esqueceu?</Link>
              </div>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    setLoginError(false);
                  }}
                  required
                  className={`w-full bg-slate-900 border ${loginError ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-800 focus:border-brand focus:ring-brand'} rounded-xl px-4 py-3 outline-none focus:ring-1 transition-all text-slate-100 placeholder-slate-600`}
                  placeholder="••••••••"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            
            {loginError && (
              <p className="text-red-500 text-sm font-medium animate-in fade-in slide-in-from-top-1 duration-300">
                E-mail ou senha incorretos. Tente novamente.
              </p>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full mt-2 bg-gradient-to-r from-brand to-brand-dark text-white font-semibold rounded-xl px-4 py-3 flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? "Autenticando..." : "Entrar no Painel"}
              {!loading && <ArrowRight className="w-5 h-5" />}
            </button>

            <div className="space-y-3 pt-2">
              <p className="text-center text-sm text-slate-400">
                Não tem conta?{' '}
                <Link href="/register" className="text-brand font-semibold hover:underline">
                  Criar conta grátis
                </Link>
              </p>
              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5" /></div>
                <div className="relative flex justify-center text-xs"><span className="bg-[#020617] px-3 text-slate-600">ou</span></div>
              </div>
              <p className="text-center text-xs text-slate-600">
                Aluno? Faça login acima com o e-mail que seu personal cadastrou para você.
              </p>
            </div>
          </form>
        </div>
      </div>

      {/* Right Marketing Section */}
      <div className="hidden lg:flex flex-1 relative items-center justify-center p-12 glass-panel border-l-0 z-10 m-6 rounded-3xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-bl from-slate-800/40 to-transparent" />
        <div className="relative z-10 max-w-lg text-center space-y-8">
          <div className="inline-flex p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md mb-6 shadow-2xl">
            <ActivitySquare className="w-16 h-16 text-accent" />
          </div>
          <h3 className="text-4xl font-bold leading-tight">Acelere os resultados dos seus alunos.</h3>
          <p className="text-lg text-slate-400">
            Acompanhe métricas, monte dietas inteligentes e periodize treinos com a ferramenta mais avançada do mercado.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <div className="flex -space-x-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-12 h-12 rounded-full border-2 border-[#0f172a] bg-slate-800 flex items-center justify-center text-xs overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i+10}`} alt="avatar" />
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-300 font-medium">Junte-se a +2.000 personais</p>
          </div>
        </div>
      </div>
      
    </div>
  );
}

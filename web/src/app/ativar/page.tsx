"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Dumbbell, ShieldCheck, ArrowRight, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

const API = 'http://localhost:3001';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: '#1e293b',
  color: '#f8fafc',
});

function AtivarContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userData, setUserData] = useState<any>(null);
  const [activated, setActivated] = useState(false);

  // Form
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Token de ativação ausente.');
      setLoading(false);
      return;
    }

    async function validateToken() {
      try {
        const res = await fetch(`${API}/auth/validate-token?token=${token}`);
        if (res.ok) {
          setUserData(await res.json());
        } else {
          const err = await res.json();
          setError(err.message || 'Link inválido ou expirado.');
        }
      } catch {
        setError('Erro ao conectar com o servidor.');
      } finally {
        setLoading(false);
      }
    }

    validateToken();
  }, [token]);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      Toast.fire({ icon: 'error', title: 'As senhas não coincidem.' });
      return;
    }
    if (password.length < 6) {
      Toast.fire({ icon: 'warning', title: 'A senha deve ter pelo menos 6 caracteres.' });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API}/auth/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      });

      if (res.ok) {
        setActivated(true);
        Swal.fire({
          icon: 'success',
          title: 'Conta Ativada!',
          text: 'Sua senha foi definida com sucesso.',
          background: '#1e293b',
          color: '#fff',
          confirmButtonColor: '#3b82f6',
          timer: 3000
        });
      } else {
        const err = await res.json();
        Toast.fire({ icon: 'error', title: err.message || 'Erro ao ativar conta.' });
      }
    } catch {
      Toast.fire({ icon: 'error', title: 'Erro de conexão.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand animate-spin" />
      </div>
    );
  }

  if (activated) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6">
        <div className="w-full max-w-md glass-card rounded-3xl p-8 text-center space-y-6 animate-in zoom-in-95">
          <div className="w-20 h-20 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-white">Conta Ativada!</h1>
            <p className="text-slate-400">Sua senha foi definida com sucesso. Agora você já pode acessar seu painel.</p>
          </div>
          <button
            onClick={() => router.push('/')}
            className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            Ir para o Login <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-slate-100">
        <div className="w-full max-w-md glass-card rounded-3xl p-8 text-center space-y-6">
          <div className="w-20 h-20 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white">Ops! Link Inválido</h1>
            <p className="text-slate-400">{error}</p>
          </div>
          <p className="text-sm text-slate-500">
            Peça ao seu personal para reenviar o convite se o seu link tiver expirado (válido por 24h).
          </p>
          <button
            onClick={() => router.push('/')}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all"
          >
            Voltar ao Início
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] flex relative overflow-hidden text-slate-100">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-brand/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-accent/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />

      <div className="w-full flex items-center justify-center p-6 z-10">
        <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="flex items-center gap-3 justify-center mb-4">
            <div className="p-3 bg-gradient-to-br from-brand to-accent rounded-xl shadow-lg">
              <Dumbbell className="text-white w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Fit<span className="gradient-text">Pro</span>
            </h1>
          </div>

          <div className="glass-card rounded-3xl p-8 border border-white/5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShieldCheck className="w-20 h-20" />
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Ativar sua Conta</h2>
              <p className="text-slate-400 text-sm">
                Olá <span className="text-brand font-bold">{userData?.name}</span>! Defina uma senha segura para acessar seus treinos.
              </p>
            </div>

            <form onSubmit={handleActivate} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Nova Senha</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all text-slate-100 placeholder-slate-600"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Confirmar Senha</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Repita sua senha"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all text-slate-100 placeholder-slate-600"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full mt-4 bg-gradient-to-r from-brand to-brand-dark text-white font-bold rounded-xl px-4 py-4 flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : "Ativar minha Conta"}
                {!saving && <ArrowRight className="w-5 h-5" />}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-slate-500">
            Seu e-mail de acesso: <span className="text-slate-300">{userData?.email}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AtivarPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand animate-spin" />
      </div>
    }>
      <AtivarContent />
    </Suspense>
  );
}

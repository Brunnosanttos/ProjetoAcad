"use client";

import { useState, useEffect, useRef } from 'react';
import {
  Dumbbell, Apple, TrendingUp, ArrowRight,
  CheckCircle2, Scale, Flame, Activity, Loader2, User, Camera
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Fancybox } from "@fancyapps/ui";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import Link from 'next/link';
import { API_URL } from '@/config/api';
import Swal from 'sweetalert2';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: '#1e293b',
  color: '#f8fafc',
});

const API = API_URL;
const token = () => typeof window !== 'undefined' ? localStorage.getItem('fit_token') || '' : '';

export default function AlunoDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [aluno, setAluno] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Avatar states
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) return;
    const parsed = JSON.parse(userData);
    setUser(parsed);
    fetchAluno(parsed.aluno?.id);

    Fancybox.bind("[data-fancybox]", {
      // Opções customizadas aqui se necessário
    });

    return () => {
      Fancybox.destroy();
    };
  }, []);

  const fetchAluno = async (alunoId: string) => {
    if (!alunoId) { setLoading(false); return; }
    try {
      const res = await fetch(`${API}/alunos/${alunoId}`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) setAluno(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.size > 5 * 1024 * 1024) {
      Toast.fire({ icon: 'error', title: 'A imagem deve ter no máximo 5MB.' });
      return;
    }

    setIsUploading(true);
    setIsAvatarMenuOpen(false);

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Upload file
      const uploadRes = await fetch(`${API}/uploads`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token()}` },
        body: formData
      });

      if (!uploadRes.ok) throw new Error('Erro no upload');
      const { url } = await uploadRes.json();

      // Update user
      const updateRes = await fetch(`${API}/users/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`
        },
        body: JSON.stringify({ avatar_url: url })
      });

      if (!updateRes.ok) throw new Error('Erro ao atualizar perfil');

      const updatedUser = { ...user, avatar_url: url };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      Toast.fire({ icon: 'success', title: 'Foto atualizada!' });
    } catch (err) {
      Toast.fire({ icon: 'error', title: 'Erro ao alterar foto.' });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-brand animate-spin" />
    </div>
  );

  const allEvolucoes = [...(aluno?.evolucoes || []), ...(aluno?.avaliacoes_fisicas || [])]
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());

  const dieta = aluno?.dietas?.[0];
  const alimentos = dieta?.alimentos || [];

  const totalKcal = alimentos.reduce((s: number, a: any) => s + ((a.alimento.calorias * a.quantidade) / 100), 0);
  const totalProt = alimentos.reduce((s: number, a: any) => s + ((a.alimento.proteina * a.quantidade) / 100), 0);
  const totalCarb = alimentos.reduce((s: number, a: any) => s + ((a.alimento.carboidrato * a.quantidade) / 100), 0);

  const pesoAtual = allEvolucoes[allEvolucoes.length - 1]?.peso || aluno?.peso_atual;
  const bfAtual = allEvolucoes[allEvolucoes.length - 1]?.percentual_gordura ?? allEvolucoes[allEvolucoes.length - 1]?.medidas?.bf ?? aluno?.bf_atual;

  const avatarUrl = user?.avatar_url ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}&backgroundColor=1e3a5f`;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <button
              onClick={() => setIsAvatarMenuOpen(!isAvatarMenuOpen)}
              disabled={isUploading}
              className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-brand/20 shrink-0 group transition-all hover:scale-105 active:scale-95"
            >
              <img src={avatarUrl} alt="Avatar" className={`w-full h-full object-cover ${isUploading ? 'opacity-50 blur-sm' : ''}`} />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                {isUploading ? <Loader2 className="w-5 h-5 animate-spin text-white" /> : <User className="w-5 h-5 text-white" />}
              </div>
            </button>

            {/* Avatar Menu */}
            {isAvatarMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsAvatarMenuOpen(false)} />
                <div className="absolute top-20 left-0 w-48 bg-slate-900 border border-white/10 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  {user?.avatar_url && (
                    <a
                      href={avatarUrl}
                      data-fancybox="profile-photo"
                      onClick={() => setIsAvatarMenuOpen(false)}
                      className="block w-full px-4 py-3 text-left text-sm text-slate-200 hover:bg-white/5 transition-colors"
                    >
                      Ver foto atual
                    </a>
                  )}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full px-4 py-3 text-left text-sm text-brand font-medium hover:bg-white/5 transition-colors border-t border-white/5"
                  >
                    Alterar foto
                  </button>
                </div>
              </>
            )}

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarUpload}
              accept="image/*"
              className="hidden"
            />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">Olá, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-slate-400">Seu personal: <span className="text-brand font-semibold">{aluno?.personal?.user?.name || '—'}</span></p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-500 text-sm font-bold">
          <CheckCircle2 className="w-4 h-4" /> Foco total nos resultados!
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Peso Atual', value: pesoAtual ? `${pesoAtual} kg` : '—', icon: Scale, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Gordura Corp.', value: bfAtual ? `${bfAtual}%` : '—', icon: Activity, color: 'text-accent', bg: 'bg-accent/10' },
          { label: 'Kcal/dia', value: totalKcal ? Math.round(totalKcal).toString() : '—', icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/10' },
          { label: 'Avaliações', value: allEvolucoes.length.toString(), icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        ].map((s) => (
          <div key={s.label} className="glass-card p-5 rounded-2xl border border-white/5 relative overflow-hidden group">
            <div className={`absolute -right-4 -top-4 w-16 h-16 rounded-full ${s.bg} blur-xl group-hover:scale-150 transition-transform duration-500`} />
            <p className="text-xs text-slate-500 uppercase font-bold mb-2">{s.label}</p>
            <div className="flex items-center justify-between">
              <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
              <div className={`p-2 rounded-xl ${s.bg}`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Treino Card */}
        <div className="glass-card p-8 rounded-[2.5rem] border border-brand/20 bg-gradient-to-br from-brand/5 to-transparent flex flex-col group">
          <div className="flex items-start justify-between mb-8">
            <div className="p-4 bg-brand rounded-2xl shadow-lg shadow-brand/20">
              <Dumbbell className="text-white w-8 h-8" />
            </div>
            <span className="text-[10px] font-bold text-brand uppercase tracking-widest bg-brand/10 px-3 py-1 rounded-full">Meu Treino</span>
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="text-2xl font-bold text-white">Treinos do Personal</h3>
            <p className="text-slate-400">Veja os treinos montados pelo seu personal trainer.</p>
          </div>
          <button
            onClick={() => router.push('/aluno/treino')}
            className="w-full mt-10 py-4 bg-brand text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-brand-dark transition-all group-hover:scale-[1.02]"
          >
            Ver Detalhes do Treino <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Dieta Card */}
        <div className="glass-card p-8 rounded-[2.5rem] border border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-transparent flex flex-col group">
          <div className="flex items-start justify-between mb-8">
            <div className="p-4 bg-emerald-500 rounded-2xl shadow-lg shadow-emerald-500/20">
              <Apple className="text-white w-8 h-8" />
            </div>
            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full">Alimentação</span>
          </div>
          <div className="flex-1 space-y-4">
            <h3 className="text-2xl font-bold text-white">Plano Alimentar</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Kcal</p>
                <p className="text-lg font-bold text-white">{Math.round(totalKcal) || '—'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Proteína</p>
                <p className="text-lg font-bold text-emerald-400">{Math.round(totalProt) || '—'}g</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Carbo</p>
                <p className="text-lg font-bold text-blue-400">{Math.round(totalCarb) || '—'}g</p>
              </div>
            </div>
          </div>
          <button
            onClick={() => router.push('/aluno/dieta')}
            className="w-full mt-10 py-4 bg-white text-black font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-200 transition-all group-hover:scale-[1.02]"
          >
            Abrir Plano Alimentar <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Evolution Section */}
      <div className="glass-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="text-accent w-6 h-6" /> Minha Evolução
          </h2>
          <button onClick={() => router.push('/aluno/evolucao')} className="text-xs font-bold text-brand hover:underline flex items-center gap-1">
            Ver Histórico Completo <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {allEvolucoes.length === 0 ? (
          <p className="text-slate-500 text-sm">Nenhum registro de evolução encontrado. Aguarde seu personal registrar sua avaliação.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase">Peso Atual</p>
              <p className="text-3xl font-black text-white">{pesoAtual || '—'} <span className="text-sm font-normal text-slate-600">kg</span></p>
              {allEvolucoes.length >= 2 && (
                <p className={`text-[10px] font-bold flex items-center gap-1 ${allEvolucoes[allEvolucoes.length - 1].peso < allEvolucoes[allEvolucoes.length - 2].peso ? 'text-emerald-500' : 'text-red-400'}`}>
                  {allEvolucoes[allEvolucoes.length - 1].peso < allEvolucoes[allEvolucoes.length - 2].peso ? '↓' : '↑'}
                  {Math.abs(allEvolucoes[allEvolucoes.length - 1].peso - allEvolucoes[allEvolucoes.length - 2].peso).toFixed(1)}kg desde a última avaliação
                </p>
              )}
            </div>
            <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase">Gordura Corp.</p>
              <p className="text-3xl font-black text-accent">{bfAtual || '—'}<span className="text-sm font-normal text-slate-600">%</span></p>
            </div>
            <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase">Avaliações Feitas</p>
              <p className="text-3xl font-black text-white">{allEvolucoes.length}</p>
              <p className="text-xs text-slate-500">
                Última: {new Date(allEvolucoes[allEvolucoes.length - 1].data).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

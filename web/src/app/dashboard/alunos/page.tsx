"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Plus, Search, ChevronRight, X, Loader2, Target, Scale, Activity, TrendingUp, TrendingDown } from 'lucide-react';

const API = 'http://localhost:3001';

export default function AlunosPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [alunos, setAlunos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [saving, setSaving] = useState(false);

  async function fetchAlunos() {
    setLoading(true);
    try {
      const token = localStorage.getItem('fit_token');
      const res = await fetch(`${API}/alunos`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setAlunos(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchAlunos(); }, []);

  const handleCreateAluno = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('fit_token');
      const res = await fetch(`${API}/alunos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nome, email, objetivo })
      });
      if (res.ok) {
        setIsModalOpen(false); setNome(''); setEmail(''); setObjetivo('');
        alert('Aluno criado com sucesso!');
        fetchAlunos();
      } else {
        const err = await res.json();
        alert(err.message || 'Erro ao criar aluno.');
      }
    } catch { alert('Falha ao comunicar com o servidor.'); }
    finally { setSaving(false); }
  };

  const filtered = alunos.filter(a =>
    a.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.objetivo?.toLowerCase().includes(search.toLowerCase())
  );

  const objetivoColor = (obj: string) => {
    if (!obj) return 'text-slate-500 bg-slate-800/50';
    if (obj.toLowerCase().includes('hiper')) return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    if (obj.toLowerCase().includes('emagrec') || obj.toLowerCase().includes('perda')) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (obj.toLowerCase().includes('perform') || obj.toLowerCase().includes('força')) return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
    return 'text-slate-300 bg-slate-800/50 border-white/5';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 mb-1">Meus Alunos</h1>
          <p className="text-slate-400">
            {loading ? '...' : `${alunos.length} alunos cadastrados. Clique em um para ver o perfil completo.`}
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-brand hover:bg-brand-dark text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-lg shadow-brand/20 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Novo Aluno
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Buscar por nome, e-mail ou objetivo..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-[#0f172a] border border-white/5 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-brand/50 transition-colors text-sm text-slate-200 placeholder-slate-600"
        />
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-brand animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <Users className="w-16 h-16 mx-auto text-slate-700 mb-4" />
          <p className="text-slate-400 font-medium">Nenhum aluno encontrado.</p>
          <p className="text-slate-600 text-sm mt-1">
            {search ? 'Tente outro termo de busca.' : 'Clique em "Novo Aluno" para cadastrar.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(aluno => {
            const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${aluno.user?.name}&backgroundColor=1e3a5f,1e4d6b,1a3a5c`;
            const evoDiff = null; // Placeholder — will come from evolucoes when loaded

            return (
              <div
                key={aluno.id}
                onClick={() => router.push(`/dashboard/alunos/${aluno.id}`)}
                className="glass-card rounded-2xl p-5 cursor-pointer hover:border-brand/30 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10 transition-all duration-300 group flex flex-col gap-4"
              >
                {/* Avatar + name */}
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/10 shrink-0 shadow-lg">
                    <img src={avatar} alt={aluno.user?.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-100 truncate group-hover:text-brand transition-colors">
                      {aluno.user?.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{aluno.user?.email}</p>
                  </div>
                </div>

                {/* Status + Objetivo */}
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Ativo
                  </span>
                  {aluno.objetivo && (
                    <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border ${objetivoColor(aluno.objetivo)}`}>
                      <Target className="w-3 h-3" />
                      {aluno.objetivo}
                    </span>
                  )}
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/5">
                  <div className="text-center py-2 rounded-lg bg-white/[0.02]">
                    <p className="text-[10px] text-slate-600 uppercase tracking-wide flex items-center justify-center gap-1 mb-0.5">
                      <Scale className="w-2.5 h-2.5" />Peso
                    </p>
                    <p className="font-bold text-slate-200 text-sm">
                      {aluno.evolucoes?.[0]?.peso || aluno.peso_atual || '—'}
                      {(aluno.evolucoes?.[0]?.peso || aluno.peso_atual) ? ' kg' : ''}
                    </p>
                  </div>
                  <div className="text-center py-2 rounded-lg bg-white/[0.02]">
                    <p className="text-[10px] text-slate-600 uppercase tracking-wide flex items-center justify-center gap-1 mb-0.5">
                      <Activity className="w-2.5 h-2.5" />BF
                    </p>
                    <p className="font-bold text-accent text-sm">
                      {aluno.evolucoes?.[0]?.medidas?.bf || aluno.bf_atual || '—'}
                      {(aluno.evolucoes?.[0]?.medidas?.bf || aluno.bf_atual) ? '%' : ''}
                    </p>
                  </div>
                </div>

                {/* CTA */}
                <div className="flex items-center justify-between text-xs text-slate-600 group-hover:text-brand transition-colors">
                  <span>Ver perfil completo</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Novo Aluno */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-white/10 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">Cadastrar Novo Aluno</h2>
                <p className="text-sm text-slate-500 mt-0.5">A senha inicial será <code className="text-brand text-xs">123456</code></p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateAluno} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Nome do Aluno</label>
                <input type="text" value={nome} onChange={e => setNome(e.target.value)} required placeholder="Ex: Carlos Silva"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand transition-colors" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">E-mail de Acesso</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="aluno@email.com"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand transition-colors" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Objetivo</label>
                <select value={objetivo} onChange={e => setObjetivo(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand transition-colors">
                  <option value="">Selecionar objetivo...</option>
                  <option value="Hipertrofia">Hipertrofia</option>
                  <option value="Emagrecimento">Emagrecimento</option>
                  <option value="Performance">Performance</option>
                  <option value="Força">Força</option>
                  <option value="Saúde e Qualidade de Vida">Saúde e Qualidade de Vida</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-white/10 rounded-xl font-medium hover:bg-white/5 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 px-4 py-3 bg-brand hover:bg-brand-dark text-white rounded-xl font-bold transition-all shadow-lg shadow-brand/20 disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Criar Aluno'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

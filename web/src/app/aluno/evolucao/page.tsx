"use client";

import { useState, useEffect } from 'react';
import { TrendingUp, Scale, Activity, Loader2, Camera, FileText } from 'lucide-react';

const API = 'http://localhost:3001';
const token = () => localStorage.getItem('fit_token') || '';

export default function AlunoEvolucaoPage() {
  const [evolucoes, setEvolucoes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [alunoId, setAlunoId] = useState<string | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) return;
    const user = JSON.parse(userData);
    const id = user.aluno?.id;
    if (id) { setAlunoId(id); fetchEvolucoes(id); }
    else setLoading(false);
  }, []);

  const fetchEvolucoes = async (id: string) => {
    try {
      const res = await fetch(`${API}/evolucao?aluno_id=${id}`, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.ok) setEvolucoes(await res.json());
    } finally { setLoading(false); }
  };

  if (loading) return <div className="flex items-center justify-center pt-20"><Loader2 className="w-10 h-10 text-brand animate-spin" /></div>;

  const sorted = [...evolucoes].sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
  const latest = sorted[sorted.length - 1];
  const previous = sorted[sorted.length - 2];
  const diffPeso = latest && previous ? (latest.peso - previous.peso) : null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Minha Evolução</h1>
        <p className="text-slate-400">Acompanhe o seu progresso ao longo do tempo.</p>
      </div>

      {evolucoes.length === 0 ? (
        <div className="glass-card p-16 rounded-3xl border border-white/5 text-center space-y-3">
          <TrendingUp className="w-12 h-12 mx-auto text-slate-700" />
          <p className="text-slate-400 font-medium">Nenhuma avaliação registrada ainda.</p>
          <p className="text-sm text-slate-600">Seu personal registrará suas avaliações físicas aqui.</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-slate-400 mb-4"><Scale className="w-5 h-5" /> <span className="text-sm font-bold uppercase tracking-wide">Peso Atual</span></div>
              <p className="text-4xl font-black text-white">{latest?.peso} <span className="text-lg font-normal text-slate-500">kg</span></p>
              {diffPeso !== null && (
                <p className={`text-sm font-bold ${diffPeso < 0 ? 'text-emerald-500' : 'text-red-400'}`}>
                  {diffPeso > 0 ? '+' : ''}{diffPeso.toFixed(1)} kg vs. avaliação anterior
                </p>
              )}
            </div>
            <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-slate-400 mb-4"><Activity className="w-5 h-5" /> <span className="text-sm font-bold uppercase tracking-wide">Gordura Corp.</span></div>
              <p className="text-4xl font-black text-accent">{latest?.medidas?.bf ?? '—'}<span className="text-lg font-normal text-slate-500">%</span></p>
            </div>
            <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-slate-400 mb-4"><TrendingUp className="w-5 h-5" /> <span className="text-sm font-bold uppercase tracking-wide">Total de Avaliações</span></div>
              <p className="text-4xl font-black text-white">{evolucoes.length}</p>
              <p className="text-xs text-slate-500">Primeira: {new Date(sorted[0].data).toLocaleDateString('pt-BR')}</p>
            </div>
          </div>

          {/* Weight Chart */}
          {sorted.length > 1 && (
            <div className="glass-card p-6 rounded-3xl border border-white/5">
              <h3 className="font-bold text-slate-200 mb-6">Evolução de Peso</h3>
              <div className="h-40 flex items-end gap-2 border-b border-white/5 pb-2">
                {sorted.map((e, i) => {
                  const min = Math.min(...sorted.map((x) => x.peso)) - 2;
                  const max = Math.max(...sorted.map((x) => x.peso)) + 2;
                  const h = ((e.peso - min) / (max - min)) * 100;
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group relative">
                      <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-xs px-2 py-1 rounded pointer-events-none whitespace-nowrap">
                        {e.peso}kg
                      </div>
                      <div className="w-full rounded-t-lg bg-gradient-to-t from-brand/40 to-brand transition-all duration-500" style={{ height: `${h}%` }} />
                      <span className="mt-2 text-[9px] text-slate-500">
                        {new Date(e.data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* History Table */}
          <div className="glass-card rounded-3xl border border-white/5 overflow-hidden">
            <div className="p-6 border-b border-white/5">
              <h2 className="text-xl font-bold text-white">Histórico de Avaliações</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-500 uppercase border-b border-white/5 bg-white/[0.02]">
                  <th className="p-4 text-left">Data</th>
                  <th className="p-4 text-center">Peso</th>
                  <th className="p-4 text-center">BF %</th>
                  <th className="p-4 text-center hidden md:table-cell">Variação</th>
                  <th className="p-4 text-left hidden md:table-cell">Observações</th>
                  <th className="p-4 text-center">Fotos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[...sorted].reverse().map((e, i, arr) => {
                  const prev = arr[i + 1];
                  const diff = prev ? (e.peso - prev.peso) : null;
                  const fotos = Array.isArray(e.fotos) ? e.fotos : [];
                  return (
                    <tr key={e.id} className="hover:bg-white/[0.02]">
                      <td className="p-4 text-slate-300">{new Date(e.data).toLocaleDateString('pt-BR')}</td>
                      <td className="p-4 text-center font-bold text-white">{e.peso} kg</td>
                      <td className="p-4 text-center text-accent">{e.medidas?.bf ? `${e.medidas.bf}%` : '—'}</td>
                      <td className="p-4 text-center hidden md:table-cell">
                        {diff !== null
                          ? <span className={`font-bold ${diff < 0 ? 'text-emerald-400' : 'text-red-400'}`}>{diff > 0 ? '+' : ''}{diff.toFixed(1)} kg</span>
                          : <span className="text-slate-600">—</span>}
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        {e.observacoes
                          ? <span className="text-xs text-slate-400 italic flex items-center gap-1"><FileText className="w-3 h-3" />{e.observacoes.substring(0, 50)}{e.observacoes.length > 50 ? '...' : ''}</span>
                          : <span className="text-slate-700 text-xs">Sem notas</span>}
                      </td>
                      <td className="p-4 text-center">
                        {fotos.length > 0
                          ? <a href={fotos[0]} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand bg-brand/10 px-2 py-1 rounded-lg hover:bg-brand/20"><Camera className="w-3 h-3" />{fotos.length}</a>
                          : <span className="text-slate-700 text-xs">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from 'react';
import { Dumbbell, ChevronDown, ChevronUp, Loader2, Play } from 'lucide-react';

const API = 'http://localhost:3001';
const token = () => localStorage.getItem('fit_token') || '';

export default function AlunoTreinoPage() {
  const [treinos, setTreinos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [concluidos, setConcluidos] = useState<string[]>([]);

  useEffect(() => { fetchTreinos(); }, []);

  const fetchTreinos = async () => {
    try {
      const res = await fetch(`${API}/treinos`, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.ok) {
        const data = await res.json();
        const detailed = await Promise.all(
          data.map((t: any) =>
            fetch(`${API}/treinos/${t.id}`, { headers: { Authorization: `Bearer ${token()}` } })
              .then(r => r.ok ? r.json() : t)
          )
        );
        setTreinos(detailed);
      }
    } finally { setLoading(false); }
  };

  if (loading) return <div className="flex items-center justify-center pt-20"><Loader2 className="w-10 h-10 text-brand animate-spin" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Meu Treino</h1>
        <p className="text-slate-400">Treinos montados pelo seu personal trainer.</p>
      </div>

      {treinos.length === 0 ? (
        <div className="glass-card p-16 rounded-3xl border border-white/5 text-center space-y-3">
          <Dumbbell className="w-12 h-12 mx-auto text-slate-700" />
          <p className="text-slate-400 font-medium">Nenhum treino atribuído ainda.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {treinos.map((treino) => {
            const isExpanded = expanded === treino.id;
            const isDone = concluidos.includes(treino.id);
            const exercicios = treino.exercicios || [];

            return (
              <div key={treino.id} className={`glass-card rounded-3xl border transition-all duration-300 overflow-hidden ${isDone ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5 hover:border-brand/20'}`}>
                <div className="p-6 flex items-center justify-between cursor-pointer" onClick={() => setExpanded(prev => prev === treino.id ? null : treino.id)}>
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${isDone ? 'bg-emerald-500' : 'bg-brand/10'}`}>
                      <Dumbbell className={`w-5 h-5 ${isDone ? 'text-white' : 'text-brand'}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{treino.nome}</h3>
                      <p className="text-sm text-slate-500">{treino.descricao || 'Sem descrição'} • {exercicios.length} exercícios</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {isDone && <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full uppercase">Concluído</span>}
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-6 pb-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="border-t border-white/5 pt-4 space-y-3">
                      {exercicios.map((ex: any, idx: number) => (
                        <div key={ex.id} className="flex items-center justify-between p-4 bg-white/[0.02] rounded-2xl border border-white/5">
                          <div className="flex items-center gap-4">
                            <span className="w-8 h-8 rounded-full bg-brand/10 text-brand text-sm font-black flex items-center justify-center shrink-0">{idx + 1}</span>
                            <div>
                              <p className="font-bold text-white">{ex.exercicio?.nome}</p>
                              {ex.exercicio?.descricao && <p className="text-xs text-slate-500 mt-0.5">{ex.exercicio.descricao}</p>}
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-right shrink-0">
                            <div>
                              <p className="text-xs text-slate-500">Séries × Reps</p>
                              <p className="font-bold text-brand">{ex.series}×{ex.repeticoes}</p>
                            </div>
                            {ex.carga && <div><p className="text-xs text-slate-500">Carga</p><p className="font-bold text-slate-200">{ex.carga}</p></div>}
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => setConcluidos(prev => prev.includes(treino.id) ? prev.filter(x => x !== treino.id) : [...prev, treino.id])}
                      className={`w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${isDone ? 'bg-white/5 text-slate-400 hover:bg-red-500/10 hover:text-red-400' : 'bg-brand text-white shadow-lg shadow-brand/20 hover:bg-brand-dark'}`}
                    >
                      <Play className="w-4 h-4" />
                      {isDone ? 'Desfazer Conclusão' : 'Marcar como Concluído'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from 'react';
import { TrendingUp, Scale, Activity, Loader2, Camera, FileText, X } from 'lucide-react';
import { Fancybox } from "@fancyapps/ui";
import "@fancyapps/ui/dist/fancybox/fancybox.css";

const API = 'http://localhost:3001';
const token = () => localStorage.getItem('fit_token') || '';

export default function AlunoEvolucaoPage() {
  const [evolucoes, setEvolucoes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [alunoId, setAlunoId] = useState<string | null>(null);
  const [selectedEvo, setSelectedEvo] = useState<any>(null);
  const [showModalMeasures, setShowModalMeasures] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) return;
    const user = JSON.parse(userData);
    const id = user.aluno?.id;
    if (id) { setAlunoId(id); fetchEvolucoes(id); }
    else setLoading(false);

    Fancybox.bind("[data-fancybox]", {});
    return () => { Fancybox.destroy(); };
  }, []);

  const fetchEvolucoes = async (id: string) => {
    try {
      const [resEvo, resAva] = await Promise.all([
        fetch(`${API}/evolucao?aluno_id=${id}`, { headers: { Authorization: `Bearer ${token()}` } }),
        fetch(`${API}/avaliacoes/aluno/${id}`, { headers: { Authorization: `Bearer ${token()}` } })
      ]);

      let evos = [];
      let avas = [];

      if (resEvo.ok) evos = await resEvo.json();
      if (resAva.ok) avas = await resAva.json();

      // Normalize avas to look like evos for the list if needed, 
      // but the UI should handle both.
      setEvolucoes([...evos, ...avas]);
    } catch (err) {
      console.error(err);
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
              <p className="text-4xl font-black text-accent">
                {latest?.percentual_gordura ?? latest?.medidas?.bf ?? '—'}
                <span className="text-lg font-normal text-slate-500">%</span>
              </p>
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

          {/* History Table - Scrollable on mobile */}
          <div className="glass-card rounded-3xl border border-white/5 overflow-x-auto">
            <div className="p-6 border-b border-white/5">
              <h2 className="text-xl font-bold text-white">Histórico de Avaliações</h2>
            </div>
            <table className="w-full text-sm min-w-[500px] md:min-w-0">
              <thead>
                <tr className="text-xs text-slate-500 uppercase border-b border-white/5 bg-white/[0.02]">
                  <th className="p-4 text-left">Data</th>
                  <th className="p-4 text-center">Peso</th>
                  <th className="p-4 text-center">BF %</th>
                  <th className="p-4 text-center">Variação</th>
                  <th className="p-4 text-left">
                    <span className="hidden md:inline">Observações</span>
                    <span className="md:hidden">Obs.</span>
                  </th>
                  <th className="p-4 text-center">Fotos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[...sorted].reverse().map((e, i, arr) => {
                  const prev = arr[i + 1];
                  const diff = prev ? (e.peso - prev.peso) : null;
                  const fotos = Array.isArray(e.fotos) ? e.fotos : [];
                  return (
                    <tr 
                      key={e.id} 
                      className="hover:bg-white/[0.05] cursor-pointer transition-colors group"
                      onClick={() => setSelectedEvo(e)}
                    >
                      <td className="p-4 text-slate-300 font-medium">
                        {new Date(e.data).toLocaleDateString('pt-BR')}
                        {e.protocolo && <span className="block text-[8px] text-brand font-bold uppercase">{e.protocolo}</span>}
                      </td>
                      <td className="p-4 text-center font-bold text-white">{e.peso} kg</td>
                      <td className="p-4 text-center text-accent font-semibold">
                        {e.percentual_gordura ?? e.medidas?.bf ?? '—'}%
                      </td>
                      <td className="p-4 text-center">
                        {diff !== null
                          ? <span className={`font-bold ${diff < 0 ? 'text-emerald-400' : 'text-red-400'}`}>{diff > 0 ? '+' : ''}{diff.toFixed(1)} kg</span>
                          : <span className="text-slate-600">—</span>}
                      </td>
                      <td className="p-4">
                        {e.observacoes
                          ? <span className="text-xs text-slate-400 italic flex items-center gap-1 line-clamp-1 max-w-[150px]"><FileText className="w-3 h-3 shrink-0" />{e.observacoes}</span>
                          : <span className="text-slate-700 text-xs">Sem notas</span>}
                      </td>
                      <td className="p-4 text-center">
                        {fotos.length > 0
                          ? (
                            <div className="flex justify-center" onClick={(ev) => ev.stopPropagation()}>
                              {fotos.map((f: string, fIdx: number) => (
                                <a 
                                  key={fIdx} 
                                  href={f} 
                                  data-fancybox={`gallery-${e.id}`}
                                  className={fIdx === 0 ? "inline-flex items-center gap-1 text-xs text-brand bg-brand/10 px-2.5 py-1.5 rounded-lg hover:bg-brand/20 transition-colors font-bold" : "hidden"}
                                >
                                  <Camera className="w-3.5 h-3.5" />
                                  {fotos.length}
                                </a>
                              ))}
                            </div>
                          )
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

      {/* Modal Detalhes da Avaliação (Igual ao do Personal) */}
      {selectedEvo && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0f172a] border border-white/10 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div>
                <h2 className="text-xl font-bold text-white">Minha Avaliação</h2>
                <p className="text-sm text-slate-500">{new Date(selectedEvo.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
              </div>
              <button 
                onClick={() => setSelectedEvo(null)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">Peso</p>
                  <p className="text-xl font-black text-white">{selectedEvo.peso} <span className="text-xs font-normal text-slate-500">kg</span></p>
                </div>
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">BF</p>
                  <p className="text-xl font-black text-accent">{selectedEvo.percentual_gordura ?? selectedEvo.medidas?.bf ?? '—'}<span className="text-xs font-normal text-slate-500">%</span></p>
                </div>
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">M. Magra</p>
                  <p className="text-xl font-black text-emerald-500">{selectedEvo.massa_magra ?? '—'}<span className="text-xs font-normal text-slate-500">kg</span></p>
                </div>
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">M. Gorda</p>
                  <p className="text-xl font-black text-red-500">{selectedEvo.massa_gorda ?? '—'}<span className="text-xs font-normal text-slate-500">kg</span></p>
                </div>
              </div>

              {/* Medidas Detalhadas (Collapsible) */}
              <div className="space-y-3">
                <button 
                  onClick={() => setShowModalMeasures(!showModalMeasures)}
                  className="w-full flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.05] transition-all group"
                >
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-brand" />
                    <span className="text-sm font-bold text-slate-300 uppercase tracking-wider">Ver Medidas Detalhadas</span>
                  </div>
                  <span className="text-brand text-xs font-bold group-hover:underline">
                    {showModalMeasures ? 'Ocultar' : 'Expandir'}
                  </span>
                </button>

                {showModalMeasures && (
                  <div className="p-6 bg-white/[0.01] border border-white/5 rounded-2xl animate-in slide-in-from-top-2 duration-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Perímetros */}
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Antropometria (cm)</h4>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                          {['pescoco', 'ombro', 'torax', 'cintura', 'abdome', 'quadril', 'braco_dir', 'braco_esq', 'coxa_dir', 'coxa_esq', 'panturrilha_dir', 'panturrilha_esq'].map(f => (
                            selectedEvo[f] && (
                              <div key={f} className="flex justify-between border-b border-white/5 pb-1">
                                <span className="text-[10px] text-slate-500 uppercase">{f.replace('_', ' ')}</span>
                                <span className="text-xs font-bold text-slate-300">{selectedEvo[f]} cm</span>
                              </div>
                            )
                          ))}
                        </div>
                      </div>
                      {/* Dobras */}
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Dobras Cutâneas (mm)</h4>
                        <div className="grid grid-cols-1 gap-y-2">
                          {['dobra_tricipital', 'dobra_subescapular', 'dobra_suprailiaca', 'dobra_abdominal', 'dobra_peitoral', 'dobra_axilar_media', 'dobra_coxa'].map(f => (
                            selectedEvo[f] && (
                              <div key={f} className="flex justify-between border-b border-white/5 pb-1">
                                <span className="text-[10px] text-slate-500 uppercase">{f.replace('dobra_', '').replace('_', ' ')}</span>
                                <span className="text-xs font-bold text-slate-300">{selectedEvo[f]} mm</span>
                              </div>
                            )
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {selectedEvo.fotos && Array.isArray(selectedEvo.fotos) && selectedEvo.fotos.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Camera className="w-4 h-4 text-brand" /> Fotos do Registro
                  </h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {selectedEvo.fotos.map((foto: string, idx: number) => (
                      <a 
                        key={idx} 
                        href={foto} 
                        data-fancybox="modal-gallery-aluno" 
                        className="aspect-square rounded-xl overflow-hidden border border-white/10 hover:border-brand/50 transition-all hover:scale-[1.02]"
                      >
                        <img src={foto} className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-accent" /> Observações do Personal
                </h3>
                <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl">
                  <p className="text-slate-300 leading-relaxed whitespace-pre-wrap text-sm">
                    {selectedEvo.observacoes || "Nenhuma observação registrada pelo seu personal."}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/5 bg-white/[0.02]">
              <button 
                onClick={() => setSelectedEvo(null)}
                className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-colors"
              >
                Fechar Detalhes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

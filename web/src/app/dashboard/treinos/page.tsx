"use client";

import { useState, useEffect } from 'react';
import { Dumbbell, Plus, Search, ChevronRight, Activity, Calendar, X, Trash2, Loader2, Check } from 'lucide-react';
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

export default function TreinosPage() {
  const [treinos, setTreinos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTreino, setSelectedTreino] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  // Create Form State
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [selectedExercicios, setSelectedExercicios] = useState<any[]>([]);
  const [exSearch, setExSearch] = useState('');
  const [exResults, setExResults] = useState<any[]>([]);
  const [creatingEx, setCreatingEx] = useState(false);
  const [saving, setSaving] = useState(false);

  const token = () => localStorage.getItem('fit_token');

  async function fetchTreinos() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/treinos`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) setTreinos(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function searchExercicios(query: string) {
    if (!query) return setExResults([]);
    try {
      const res = await fetch(`${API}/exercicios?search=${query}`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) setExResults(await res.json());
    } catch (err) { console.error(err); }
  }

  useEffect(() => { fetchTreinos(); }, []);

  const handleAddExercicio = (ex: any) => {
    if (selectedExercicios.find(e => e.id === ex.id)) return;
    setSelectedExercicios([...selectedExercicios, { ...ex, series: 3, repeticoes: '12', carga: '' }]);
    setExSearch('');
    setExResults([]);
  };

  const handleCreateCustomExercicio = async () => {
    if (!exSearch.trim()) return;
    setCreatingEx(true);
    try {
      const res = await fetch(`${API}/exercicios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ nome: exSearch, descricao: 'Personalizado' })
      });
      if (res.ok) {
        const novo = await res.json();
        handleAddExercicio(novo);
      }
    } catch (err) { console.error(err); }
    finally { setCreatingEx(false); }
  };

  const handleSaveTreino = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || selectedExercicios.length === 0) {
      Toast.fire({ icon: 'warning', title: 'Preencha o nome e adicione exercícios.' });
      return;
    }
    
    setSaving(true);
    try {
      const res = await fetch(`${API}/treinos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({
          nome,
          descricao,
          exercicios: selectedExercicios.map(ex => ({
            exercicio_id: ex.id,
            series: ex.series,
            repeticoes: ex.repeticoes,
            carga: ex.carga
          }))
        })
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNome('');
        setDescricao('');
        setSelectedExercicios([]);
        fetchTreinos();
        Toast.fire({ icon: 'success', title: 'Treino criado com sucesso!' });
      }
    } catch (err) { Toast.fire({ icon: 'error', title: 'Erro ao salvar treino.' }); }
    finally { setSaving(false); }
  };

  const handleDeleteTreino = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const result = await Swal.fire({
      title: 'Excluir Treino?',
      text: "Esta ação não pode ser desfeita.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#3b82f6',
      confirmButtonText: 'Sim, excluir!',
      cancelButtonText: 'Cancelar',
      background: '#1e293b',
      color: '#fff'
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`${API}/treinos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) {
        fetchTreinos();
        Toast.fire({ icon: 'success', title: 'Treino excluído.' });
      }
    } catch { Toast.fire({ icon: 'error', title: 'Erro ao excluir.' }); }
  };

  const handleViewTreino = async (id: string) => {
    try {
      const res = await fetch(`${API}/treinos/${id}`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) {
        setSelectedTreino(await res.json());
        setIsDetailModalOpen(true);
      }
    } catch (err) { console.error(err); }
  };

  const filteredTreinos = treinos.filter(t => t.nome.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 mb-1 flex items-center gap-2">
            <Dumbbell className="w-8 h-8 text-brand" />
            Gestão de Treinos
          </h1>
          <p className="text-slate-400">Crie planilhas de exercícios para seus alunos.</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand hover:bg-brand-dark text-white px-4 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-brand/20 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Novo Treino
        </button>
      </div>

      <div className="flex items-center gap-4 glass-panel p-2 rounded-xl">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text"
            placeholder="Buscar treinos salvos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/50 border border-white/5 rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-brand/50 transition-colors text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-brand animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="glass-card border-dashed border-2 border-slate-700 hover:border-brand hover:bg-brand/5 flex flex-col items-center justify-center p-8 rounded-2xl transition-all h-[220px] group text-slate-400 hover:text-brand"
          >
            <div className="p-4 bg-slate-800 rounded-full group-hover:bg-brand/20 mb-4 transition-colors">
              <Plus className="w-8 h-8" />
            </div>
            <span className="font-semibold">Criar do Zero</span>
          </button>

          {filteredTreinos.map((treino) => (
            <div 
              key={treino.id} 
              onClick={() => handleViewTreino(treino.id)}
              className="glass-card rounded-2xl p-6 flex flex-col justify-between h-[220px] group hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10 transition-all cursor-pointer"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 bg-slate-800 text-slate-300 text-xs font-medium rounded-full border border-white/5">
                    {treino.descricao || 'Treino'}
                  </span>
                  <button 
                    onClick={(e) => handleDeleteTreino(treino.id, e)}
                    className="p-1.5 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-brand transition-colors">{treino.nome}</h3>
                <p className="text-slate-400 text-sm flex items-center gap-1.5">
                  <Dumbbell className="w-4 h-4" /> {treino._count?.exercicios || 0} exercícios cadastrados
                </p>
              </div>
              
              <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-4">
                <span className="text-xs text-slate-500">Criado {new Date(treino.created_at || Date.now()).toLocaleDateString('pt-BR')}</span>
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-brand group-hover:text-white text-slate-400 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col rounded-3xl shadow-2xl border border-white/10 animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Plus className="w-6 h-6 text-brand" /> Novo Treino
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveTreino} className="p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Nome do Treino</label>
                  <input 
                    type="text" 
                    value={nome}
                    onChange={e => setNome(e.target.value)}
                    placeholder="Ex: Peito e Tríceps A"
                    className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-brand transition-colors text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Descrição / Tipo</label>
                  <input 
                    type="text" 
                    value={descricao}
                    onChange={e => setDescricao(e.target.value)}
                    placeholder="Ex: Hipertrofia"
                    className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-brand transition-colors text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Exercícios do Plano</label>
                  <span className="text-xs text-slate-400">{selectedExercicios.length} selecionados</span>
                </div>

                {/* Ex Search */}
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Pesquisar exercício base..."
                    value={exSearch}
                    onChange={e => { setExSearch(e.target.value); searchExercicios(e.target.value); }}
                    className="w-full bg-white/5 border border-white/5 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-brand/50 transition-all text-sm"
                  />
                  {exResults.length > 0 ? (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-10 max-h-48 overflow-y-auto divide-y divide-white/5">
                      {exResults.map(ex => (
                        <button 
                          key={ex.id}
                          type="button"
                          onClick={() => handleAddExercicio(ex)}
                          className="w-full p-3 text-left hover:bg-brand/10 flex justify-between items-center transition-colors group"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-slate-200">{ex.nome}</span>
                            {ex.personal_id && (
                              <span className="text-[9px] bg-brand/20 text-brand px-1.5 py-0.5 rounded-full font-bold uppercase">Personalizado</span>
                            )}
                          </div>
                          <Plus className="w-4 h-4 text-brand" />
                        </button>
                      ))}
                    </div>
                  ) : exSearch.length > 1 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-10">
                      <button
                        type="button"
                        onClick={handleCreateCustomExercicio}
                        disabled={creatingEx}
                        className="w-full p-3 text-left hover:bg-brand/10 flex justify-between items-center transition-colors"
                      >
                        <span className="text-sm text-slate-400">Criar <span className="font-bold text-white">"{exSearch}"</span> como exercício personalizado</span>
                        {creatingEx ? <Loader2 className="w-4 h-4 text-brand animate-spin" /> : <Plus className="w-4 h-4 text-brand" />}
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {selectedExercicios.map((ex, idx) => (
                    <div key={ex.id} className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl space-y-3 animate-in slide-in-from-left-2 duration-200">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-200 flex items-center gap-2">
                          <span className="w-6 h-6 bg-brand/20 text-brand rounded-lg flex items-center justify-center text-[10px]">{idx + 1}</span>
                          {ex.nome}
                        </span>
                        <button 
                          type="button"
                          onClick={() => setSelectedExercicios(selectedExercicios.filter(e => e.id !== ex.id))}
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-[10px] text-slate-500 block mb-1">Séries</label>
                          <input 
                            type="number" 
                            value={ex.series}
                            onChange={e => {
                              const newArr = [...selectedExercicios];
                              newArr[idx].series = e.target.value;
                              setSelectedExercicios(newArr);
                            }}
                            className="w-full bg-slate-950 border border-white/5 rounded-lg px-2 py-1.5 text-center text-sm outline-none focus:border-brand/50"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-500 block mb-1">Reps</label>
                          <input 
                            type="text" 
                            value={ex.repeticoes}
                            onChange={e => {
                              const newArr = [...selectedExercicios];
                              newArr[idx].repeticoes = e.target.value;
                              setSelectedExercicios(newArr);
                            }}
                            className="w-full bg-slate-950 border border-white/5 rounded-lg px-2 py-1.5 text-center text-sm outline-none focus:border-brand/50"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-500 block mb-1">Carga</label>
                          <input 
                            type="text" 
                            value={ex.carga}
                            onChange={e => {
                              const newArr = [...selectedExercicios];
                              newArr[idx].carga = e.target.value;
                              setSelectedExercicios(newArr);
                            }}
                            placeholder="kg"
                            className="w-full bg-slate-950 border border-white/5 rounded-lg px-2 py-1.5 text-center text-sm outline-none focus:border-brand/50"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  {selectedExercicios.length === 0 && (
                    <div className="text-center py-8 text-slate-600 border border-dashed border-white/5 rounded-2xl italic text-sm">
                      Nenhum exercício adicionado ainda.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-white/5">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 border border-white/10 rounded-xl font-bold text-slate-400 hover:bg-white/5 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 bg-brand hover:bg-brand-dark text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-brand/20"
                >
                  {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                  Salvar Treino
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {isDetailModalOpen && selectedTreino && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-xl max-h-[85vh] overflow-hidden flex flex-col rounded-3xl shadow-2xl border border-white/10 animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Dumbbell className="w-6 h-6 text-brand" /> {selectedTreino.nome}
                </h2>
                <p className="text-xs text-slate-500 mt-1">{selectedTreino.descricao || 'Sem descrição'}</p>
              </div>
              <button onClick={() => setIsDetailModalOpen(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-widest px-2">
                <span>Exercício</span>
                <div className="flex gap-8">
                  <span>Séries / Reps</span>
                  <span className="w-12 text-right">Carga</span>
                </div>
              </div>

              <div className="space-y-2">
                {selectedTreino.exercicios?.map((ex: any, idx: number) => (
                  <div key={ex.id} className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-between group hover:bg-brand/5 transition-all">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-600">{idx + 1}</span>
                      <span className="font-semibold text-slate-200">{ex.exercicio?.nome}</span>
                    </div>
                    <div className="flex items-center gap-8 text-sm">
                      <span className="text-slate-400 font-medium">
                        {ex.series} <span className="text-slate-600">x</span> {ex.repeticoes}
                      </span>
                      <span className="w-12 text-right font-bold text-brand">{ex.carga || '—'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 bg-white/[0.02] border-t border-white/5">
              <button 
                onClick={() => setIsDetailModalOpen(false)}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


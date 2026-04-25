"use client";

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Fancybox } from "@fancyapps/ui";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import Swal from 'sweetalert2';
import {
  ArrowLeft, Apple, TrendingUp, Dumbbell, Flame,
  Loader2, Search, Plus, Target, Scale, Activity,
  LayoutDashboard, FileText, Egg, Beef, Wheat, Camera, Image, X, Trash2
} from 'lucide-react';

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

type Tab = 'visao-geral' | 'dieta' | 'evolucao' | 'treino' | 'observacoes';

export default function AlunoPerfilPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [aluno, setAluno] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('visao-geral');
  const [observacoes, setObservacoes] = useState('');
  const [savingObs, setSavingObs] = useState(false);

  // Food search
  const [foodQuery, setFoodQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [foodResult, setFoodResult] = useState<any | null>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [foodList, setFoodList] = useState<any[]>([]);
  const [showFoodList, setShowFoodList] = useState(false);
  const [quantity, setQuantity] = useState(100);
  const [isAdding, setIsAdding] = useState(false);

  // Evolution
  const [showEvoForm, setShowEvoForm] = useState(false);
  const [evoPeso, setEvoPeso] = useState('');
  const [evoBf, setEvoBf] = useState('');
  const [evoObs, setEvoObs] = useState('');
  const [savingEvo, setSavingEvo] = useState(false);
  const [evoPhotos, setEvoPhotos] = useState<File[]>([]);
  const [isUploadingProfile, setIsUploadingProfile] = useState(false);

  // Workouts (Treinos) Linking
  const [allTreinos, setAllTreinos] = useState<any[]>([]);
  const [loadingTreinos, setLoadingTreinos] = useState(false);
  const [showTreinoModal, setShowTreinoModal] = useState(false);
  const [linkingTreino, setLinkingTreino] = useState<string | null>(null);
  const [selectedEvo, setSelectedEvo] = useState<any>(null);

  const token = () => localStorage.getItem('fit_token') || '';

  async function fetchAluno() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/alunos/${id}`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) setAluno(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { 
    fetchAluno(); 
    Fancybox.bind("[data-fancybox]", {
      // Custom options
    });
    return () => {
      Fancybox.destroy();
    };
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      // Don't fetch if query matches the current result (selection just happened)
      if (foodQuery.length > 1 && foodQuery !== foodResult?.nome) {
        try {
          const res = await fetch(`${API}/dietas/alimentos?search=${encodeURIComponent(foodQuery)}`, {
            headers: { Authorization: `Bearer ${token()}` }
          });
          if (res.ok) {
            const data = await res.json();
            setSuggestions(data.slice(0, 5));
            setShowSuggestions(true);
          }
        } catch (err) { console.error(err); }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [foodQuery, foodResult]);

  useEffect(() => {
    if (activeTab === 'treino' && allTreinos.length === 0) {
      const fetchAllTreinos = async () => {
        setLoadingTreinos(true);
        try {
          const res = await fetch(`${API}/treinos`, { headers: { Authorization: `Bearer ${token()}` } });
          if (res.ok) setAllTreinos(await res.json());
        } finally { setLoadingTreinos(false); }
      };
      fetchAllTreinos();
    }
  }, [activeTab]);

  const handleFoodSearch = async () => {
    if (!foodQuery.trim()) return;
    setIsSearching(true);
    setFoodResult(null);
    try {
      const res = await fetch(`${API}/dietas/alimentos/buscar?nome=${encodeURIComponent(foodQuery)}`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) setFoodResult(await res.json());
      else Toast.fire({ icon: 'error', title: 'Nenhum alimento encontrado.' });
    } catch { Toast.fire({ icon: 'error', title: 'Erro na busca.' }); }
    finally { setIsSearching(false); }
  };

  const fetchAllAlimentos = async () => {
    try {
      const res = await fetch(`${API}/dietas/alimentos`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) setFoodList(await res.json());
      setShowFoodList(true);
    } catch { alert('Erro ao carregar banco de alimentos.'); }
  };

  const handleAddFood = async () => {
    if (!foodResult || !aluno?.dietas?.[0]) { 
      Toast.fire({ icon: 'warning', title: 'Aluno sem dieta vinculada.' }); 
      return; 
    }
    setIsAdding(true);
    try {
      const dietaId = aluno.dietas[0].id;
      const res = await fetch(`${API}/dietas/${dietaId}/alimentos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ alimento_id: foodResult.id, quantidade: Number(quantity) })
      });
      if (res.ok) { 
        setFoodResult(null); 
        setFoodQuery(''); 
        fetchAluno(); 
        Toast.fire({ icon: 'success', title: 'Alimento adicionado!' });
      }
    } catch { Toast.fire({ icon: 'error', title: 'Erro ao adicionar.' }); }
    finally { setIsAdding(false); }
  };

  const handleAddEvolucao = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEvo(true);
    try {
      const fotos: string[] = [];
      
      // Upload all photos
      for (const photo of evoPhotos) {
        const formData = new FormData();
        formData.append('file', photo);
        const uploadRes = await fetch(`${API}/uploads`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token()}` },
          body: formData
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          fotos.push(uploadData.url);
        }
      }

      const res = await fetch(`${API}/evolucao`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ 
          aluno_id: id, 
          peso: Number(evoPeso), 
          medidas: { bf: Number(evoBf) },
          fotos: fotos,
          observacoes: evoObs
        })
      });
      if (res.ok) { 
        setShowEvoForm(false); 
        setEvoPeso(''); 
        setEvoBf(''); 
        setEvoObs('');
        setEvoPhotos([]); 
        fetchAluno(); 
        Toast.fire({ icon: 'success', title: 'Avaliação salva com sucesso!' });
      }
    } catch { Toast.fire({ icon: 'error', title: 'Erro ao salvar evolução.' }); }
    finally { setSavingEvo(false); }
  };

  const handleProfilePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingProfile(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await fetch(`${API}/uploads`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token()}` },
        body: formData
      });

      if (uploadRes.ok) {
        const uploadData = await uploadRes.json();
        const res = await fetch(`${API}/users/${aluno.user_id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
          body: JSON.stringify({ avatar_url: uploadData.url })
        });
        if (res.ok) {
          Toast.fire({ icon: 'success', title: 'Foto de perfil atualizada!' });
          fetchAluno();
        } else {
          Toast.fire({ icon: 'error', title: 'Erro ao vincular foto.' });
        }
      } else {
        Toast.fire({ icon: 'error', title: 'Erro ao subir arquivo.' });
      }
    } catch (err) { 
      console.error(err);
      Toast.fire({ icon: 'error', title: 'Erro ao carregar foto.' }); 
    }
    finally { setIsUploadingProfile(false); }
  };

  const handleVincularTreino = async (treinoId: string) => {
    setLinkingTreino(treinoId);
    try {
      const res = await fetch(`${API}/alunos/${id}/treinos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ treino_id: treinoId })
      });
      if (res.ok) {
        setShowTreinoModal(false);
        fetchAluno();
        Toast.fire({ icon: 'success', title: 'Treino vinculado!' });
      } else {
        const err = await res.json();
        Toast.fire({ icon: 'error', title: err.message || 'Erro ao vincular.' });
      }
    } finally { setLinkingTreino(null); }
  };

  const handleDesvincularTreino = async (treinoId: string) => {
    const result = await Swal.fire({
      title: 'Desvincular Treino?',
      text: "O aluno não terá mais acesso a este treino.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Sim, remover!',
      cancelButtonText: 'Cancelar',
      background: '#1e293b',
      color: '#fff'
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`${API}/alunos/${id}/treinos/${treinoId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) {
        fetchAluno();
        Toast.fire({ icon: 'success', title: 'Treino removido.' });
      }
    } catch { Toast.fire({ icon: 'error', title: 'Erro ao desvincular.' }); }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-brand animate-spin" />
    </div>
  );

  if (!aluno) return (
    <div className="text-center text-slate-400 pt-20">Aluno não encontrado.</div>
  );

  const dieta = aluno.dietas?.[0];
  const alimentos = dieta?.alimentos || [];
  const evolucoes = aluno.evolucoes || [];
  const totalKcal = alimentos.reduce((s: number, a: any) => s + ((a.alimento.calorias * a.quantidade) / 100), 0);
  const totalProt = alimentos.reduce((s: number, a: any) => s + ((a.alimento.proteina * a.quantidade) / 100), 0);
  const totalCarb = alimentos.reduce((s: number, a: any) => s + ((a.alimento.carboidrato * a.quantidade) / 100), 0);
  const totalGord = alimentos.reduce((s: number, a: any) => s + ((a.alimento.gordura * a.quantidade) / 100), 0);

  const avatarUrl = aluno.user?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${aluno.user?.name}&backgroundColor=1e3a5f`;
  const pesoAtual = evolucoes.length > 0 ? evolucoes[evolucoes.length - 1].peso : aluno.peso_atual;
  const bfAtual = evolucoes.length > 0 ? evolucoes[evolucoes.length - 1].medidas?.bf : aluno.bf_atual;

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'visao-geral', label: 'Visão Geral', icon: LayoutDashboard },
    { key: 'dieta', label: 'Dieta', icon: Apple },
    { key: 'evolucao', label: 'Avaliação', icon: TrendingUp },
    { key: 'treino', label: 'Treino', icon: Dumbbell },
    { key: 'observacoes', label: 'Observações', icon: FileText },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-400">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-slate-500 text-sm">Alunos /</span>
        <span className="text-slate-200 text-sm font-medium">{aluno.user?.name}</span>
      </div>

      {/* Profile Hero */}
      <div className="glass-card rounded-2xl p-4 md:p-6 flex flex-col md:flex-row gap-6 items-center md:items-center">
        <div className="flex flex-col md:flex-row items-center md:items-center gap-6 w-full flex-1 min-w-0">
          <div className="relative group w-24 h-24 rounded-2xl overflow-hidden border-2 border-brand/30 shrink-0 shadow-xl shadow-brand/10">
            <img src={avatarUrl} alt={aluno.user?.name} className="w-full h-full object-cover" />
            <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="w-6 h-6 text-white mb-1" />
              <span className="text-[10px] text-white font-bold uppercase">Mudar Foto</span>
              <input type="file" className="hidden" accept="image/*" onChange={handleProfilePhotoUpload} />
            </label>
            {isUploadingProfile && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-100 truncate px-2">{aluno.user?.name}</h1>
            <p className="text-slate-400 text-sm mb-3 truncate px-2">{aluno.user?.email}</p>
            <div className="flex justify-center md:justify-start">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/10 border border-brand/20 text-brand text-xs font-semibold">
                <Target className="w-3 h-3" /> {aluno.objetivo || 'Sem objetivo definido'}
              </span>
            </div>
          </div>
        </div>

        {/* Stats Grid for Mobile / Inline for Desktop */}
        <div className="grid grid-cols-3 md:flex gap-4 md:gap-6 w-full md:w-auto pt-6 md:pt-0 border-t md:border-t-0 border-white/5 shrink-0">
          <div className="text-center">
            <p className="text-[10px] md:text-xs text-slate-500 uppercase tracking-wide mb-1 flex items-center justify-center gap-1"><Scale className="w-3 h-3" />Peso</p>
            <p className="text-lg md:text-2xl font-bold text-slate-100">{pesoAtual || '—'}<span className="text-[10px] md:text-sm text-slate-500 font-normal"> kg</span></p>
          </div>
          <div className="hidden md:block w-px h-10 bg-white/5" />
          <div className="text-center">
            <p className="text-[10px] md:text-xs text-slate-500 uppercase tracking-wide mb-1 flex items-center justify-center gap-1"><Activity className="w-3 h-3" />BF</p>
            <p className="text-lg md:text-2xl font-bold text-accent">{bfAtual || '—'}<span className="text-[10px] md:text-sm text-slate-500 font-normal"> %</span></p>
          </div>
          <div className="hidden md:block w-px h-10 bg-white/5" />
          <div className="text-center">
            <p className="text-[10px] md:text-xs text-slate-500 uppercase tracking-wide mb-1 flex items-center justify-center gap-1"><Flame className="w-3 h-3" />Kcal</p>
            <p className="text-lg md:text-2xl font-bold text-orange-400">{Math.round(totalKcal) || '—'}</p>
          </div>
        </div>
      </div>

      {/* Tabs - Scrollable on mobile */}
      <div className="overflow-x-auto pb-2 scrollbar-hide">
        <div className="flex gap-1 glass-panel p-1 rounded-xl w-max">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-4 md:px-5 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all whitespace-nowrap ${activeTab === key ? 'bg-brand text-white shadow-lg shadow-brand/30' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ===== TAB: VISÃO GERAL ===== */}
      {activeTab === 'visao-geral' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Macro Summary */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2"><Flame className="w-4 h-4 text-orange-400" />Nutrição Diária</h3>
            {alimentos.length === 0 ? (
              <p className="text-sm text-slate-500">Nenhum alimento cadastrado ainda.</p>
            ) : (
              <div className="space-y-3">
                {[{label:'Calorias',val:Math.round(totalKcal),unit:'kcal',color:'text-orange-400',icon:Flame},{label:'Proteína',val:Math.round(totalProt),unit:'g',color:'text-emerald-400',icon:Beef},{label:'Carboidrato',val:Math.round(totalCarb),unit:'g',color:'text-blue-400',icon:Wheat},{label:'Gordura',val:Math.round(totalGord),unit:'g',color:'text-yellow-400',icon:Egg}].map(m => (
                  <div key={m.label} className="flex items-center justify-between">
                    <span className="text-sm text-slate-400 flex items-center gap-1.5"><m.icon className={`w-3.5 h-3.5 ${m.color}`}/>{m.label}</span>
                    <span className={`font-bold ${m.color}`}>{m.val} <span className="text-xs font-normal text-slate-500">{m.unit}</span></span>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => setActiveTab('evolucao')} className="w-full text-xs text-brand hover:underline text-left">Fazer nova avaliação →</button>
          </div>

          {/* Evolução Resumo */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-brand" />Histórico de Avaliações</h3>
            {evolucoes.length === 0 ? (
              <p className="text-sm text-slate-500">Nenhum registro ainda.</p>
            ) : (
              <div className="space-y-3">
                {[...evolucoes].reverse().slice(0, 3).map((e: any) => (
                  <div key={e.id} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                    <span className="text-xs text-slate-500">{new Date(e.data).toLocaleDateString('pt-BR')}</span>
                    <span className="font-semibold text-slate-200">{e.peso} kg</span>
                    {e.medidas?.bf && <span className="text-xs text-accent">{e.medidas.bf}% BF</span>}
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => setActiveTab('evolucao')} className="w-full text-xs text-brand hover:underline text-left">Ver todas avaliações →</button>
          </div>

          {/* Info Básica */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2"><Scale className="w-4 h-4 text-accent" />Dados do Aluno</h3>
            <div className="space-y-3">
              {[{label:'E-mail',val:aluno.user?.email},{label:'Objetivo',val:aluno.objetivo||'—'},{label:'Peso Inicial',val:aluno.peso_atual?`${aluno.peso_atual} kg`:'—'},{label:'BF Inicial',val:aluno.bf_atual?`${aluno.bf_atual}%`:'—'},{label:'Registros',val:`${evolucoes.length} check-ins`},{label:'Alimentos',val:`${alimentos.length} na dieta`}].map(item => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">{item.label}</span>
                  <span className="text-sm font-medium text-slate-300 truncate max-w-[150px]">{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB: DIETA ===== */}
      {activeTab === 'dieta' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Macro summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Calorias', value: `${Math.round(totalKcal)} kcal`, color: 'text-orange-400', bg: 'bg-orange-500/10' },
                { label: 'Proteína', value: `${Math.round(totalProt)}g`, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                { label: 'Carboidrato', value: `${Math.round(totalCarb)}g`, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                { label: 'Gordura', value: `${Math.round(totalGord)}g`, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
              ].map(m => (
                <div key={m.label} className={`glass-card p-4 rounded-xl ${m.bg} border border-white/5`}>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">{m.label}</p>
                  <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
                </div>
              ))}
            </div>

            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/5 flex justify-between items-center">
                <h3 className="font-semibold text-slate-200">Alimentos na Dieta</h3>
                <span className="text-xs text-slate-500">{alimentos.length} itens</span>
              </div>
              {alimentos.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-sm">
                  Nenhum alimento ainda. Use a busca ao lado para adicionar.
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-500 uppercase border-b border-white/5 bg-white/[0.02]">
                      <th className="p-3 text-left">Alimento</th>
                      <th className="p-3 text-center">Qtd</th>
                      <th className="p-3 text-center">Kcal</th>
                      <th className="p-3 text-center">Prot</th>
                      <th className="p-3 text-center">Carb</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {alimentos.map((item: any) => {
                      const factor = item.quantidade / 100;
                      return (
                        <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="p-3 font-medium text-slate-200">{item.alimento.nome}</td>
                          <td className="p-3 text-center text-slate-400">{item.quantidade}g</td>
                          <td className="p-3 text-center text-orange-400 font-medium">{Math.round(item.alimento.calorias * factor)}</td>
                          <td className="p-3 text-center text-emerald-400">{Math.round(item.alimento.proteina * factor)}g</td>
                          <td className="p-3 text-center text-blue-400">{Math.round(item.alimento.carboidrato * factor)}g</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* NutriSearch Panel */}
          <div className="glass-panel p-5 rounded-2xl border border-brand/20 h-fit space-y-4">
            <h3 className="font-semibold flex items-center gap-2"><Search className="w-4 h-4 text-accent" />Adicionar Alimento</h3>
            <div className="relative">
              <input
                type="text"
                placeholder="Ex: Frango grelhado"
                value={foodQuery}
                onChange={e => setFoodQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleFoodSearch()}
                onFocus={() => foodQuery.length > 1 && setShowSuggestions(true)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand"
              />
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-white/5 animate-in fade-in slide-in-from-top-1 duration-150">
                  {suggestions.map(s => (
                    <button 
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setFoodQuery(s.nome);
                        setFoodResult(s);
                        setShowSuggestions(false);
                      }}
                      className="w-full p-3 text-left hover:bg-brand/10 text-xs transition-colors flex justify-between items-center group"
                    >
                      <span className="text-slate-200 group-hover:text-white font-medium">{s.nome}</span>
                      <span className="text-[10px] text-slate-500">{s.calorias} kcal</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={handleFoodSearch} disabled={isSearching} className="flex-1 bg-brand hover:bg-brand-dark text-white rounded-lg py-2 text-sm font-bold transition-colors flex items-center justify-center gap-2">
                {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Search className="w-4 h-4" />Pesquisar</>}
              </button>
              <button 
                onClick={fetchAllAlimentos}
                className="bg-slate-800 text-slate-300 px-3 py-2 rounded-lg font-bold text-sm hover:bg-slate-700 transition-all border border-white/5"
                title="Ver Banco de Alimentos"
              >
                <FileText className="w-4 h-4" />
              </button>
            </div>

            {foodResult && (
              <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-200">
                <p className="font-bold text-sm text-slate-100 uppercase">{foodResult.nome}</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div><p className="text-[10px] text-slate-500">Prot</p><p className="text-xs font-bold text-emerald-400">{foodResult.proteina}g</p></div>
                  <div><p className="text-[10px] text-slate-500">Carb</p><p className="text-xs font-bold text-blue-400">{foodResult.carboidrato}g</p></div>
                  <div><p className="text-[10px] text-slate-500">Kcal</p><p className="text-xs font-bold text-orange-400">{Math.round(foodResult.calorias)}</p></div>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Quantidade (g)</label>
                  <input type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-brand" />
                </div>
                <button onClick={handleAddFood} disabled={isAdding} className="w-full bg-accent hover:bg-accent/80 text-white rounded-lg py-2 text-xs font-bold flex items-center justify-center gap-2">
                  {isAdding ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Plus className="w-3 h-3" />Adicionar à Dieta</>}
                </button>
                <p className="text-[10px] text-slate-600 italic text-center">Fonte: {foodResult.source}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== TAB: AVALIAÇÃO ===== */}
      {activeTab === 'evolucao' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-200">Histórico de Avaliações Físicas</h2>
            <button onClick={() => setShowEvoForm(!showEvoForm)} className="flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand-dark text-white rounded-xl text-sm font-medium transition-colors">
              <Plus className="w-4 h-4" />Nova Avaliação
            </button>
          </div>

          {showEvoForm && (
            <form onSubmit={handleAddEvolucao} className="glass-card p-5 rounded-2xl space-y-4 border border-brand/20 animate-in slide-in-from-top-2 duration-200">
              <h3 className="font-semibold text-slate-200">Registrar Nova Avaliação</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Peso (kg)</label>
                  <input type="number" step="0.1" value={evoPeso} onChange={e => setEvoPeso(e.target.value)} required placeholder="77.5" className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-brand" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Gordura Corporal (%)</label>
                  <input type="number" step="0.1" value={evoBf} onChange={e => setEvoBf(e.target.value)} placeholder="15.2" className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-brand" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs text-slate-400 mb-1 block">Fotos da Avaliação (Opcional)</label>
                <div className="flex flex-wrap gap-3">
                  {evoPhotos.map((p, idx) => {
                    const url = URL.createObjectURL(p);
                    return (
                      <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-white/10 group">
                        <a href={url} data-fancybox="preview-new" className="block w-full h-full">
                          <img src={url} className="w-full h-full object-cover" />
                        </a>
                        <button 
                          type="button" 
                          onClick={() => setEvoPhotos(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute top-0.5 right-0.5 p-1 bg-red-500 text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-2 h-2" />
                        </button>
                      </div>
                    );
                  })}
                  <label className="w-20 h-20 flex flex-col items-center justify-center gap-1 border-2 border-dashed border-white/10 rounded-xl hover:border-brand/50 hover:bg-brand/5 transition-all cursor-pointer">
                    <Plus className="w-4 h-4 text-slate-500" />
                    <span className="text-[8px] text-slate-500 font-bold uppercase text-center px-1">Foto</span>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*" 
                      multiple 
                      onChange={e => {
                        const files = Array.from(e.target.files || []);
                        setEvoPhotos(prev => [...prev, ...files]);
                      }} 
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-400 mb-1 block">Observações da Avaliação</label>
                <textarea 
                  value={evoObs} 
                  onChange={e => setEvoObs(e.target.value)} 
                  placeholder="Ex: Aluno relatou cansaço, foco em membros inferiores..." 
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-brand text-sm min-h-[80px] resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setShowEvoForm(false)} className="flex-1 py-2.5 border border-white/10 rounded-xl text-sm hover:bg-white/5 transition-colors">Cancelar</button>
                <button type="submit" disabled={savingEvo} className="flex-1 py-2.5 bg-brand text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2">
                  {savingEvo ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar'}
                </button>
              </div>
            </form>
          )}

          {evolucoes.length === 0 ? (
            <div className="glass-card p-12 rounded-2xl text-center text-slate-500">Nenhum registro de evolução ainda.</div>
          ) : (
            <div className="space-y-4">
              {/* Chart */}
              <div className="glass-card p-6 rounded-2xl">
                <h3 className="font-semibold text-slate-200 mb-6">Evolução de Peso</h3>
                <div className="h-48 flex items-end gap-3 border-b border-white/5 pb-2">
                  {evolucoes.map((e: any, i: number) => {
                    const min = Math.min(...evolucoes.map((x: any) => x.peso)) - 2;
                    const max = Math.max(...evolucoes.map((x: any) => x.peso)) + 2;
                    const h = ((e.peso - min) / (max - min)) * 100;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group relative">
                        <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 border border-slate-700 text-white text-xs px-2 py-1 rounded pointer-events-none whitespace-nowrap">
                          {e.peso}kg
                        </div>
                        <div className="w-full rounded-t-lg bg-gradient-to-t from-brand/30 to-brand transition-all duration-500" style={{ height: `${h}%` }} />
                        <span className="mt-2 text-[10px] text-slate-500">
                          {new Date(e.data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Table - Scrollable on mobile */}
              <div className="glass-card rounded-2xl overflow-x-auto">
                <table className="w-full text-sm min-w-[500px] md:min-w-0">
                  <thead>
                    <tr className="text-xs text-slate-500 uppercase border-b border-white/5 bg-white/[0.02]">
                      <th className="p-3 text-left">Data</th>
                      <th className="p-3 text-center">Peso</th>
                      <th className="p-3 text-center">BF %</th>
                      <th className="p-3 text-left">
                        <span className="hidden md:inline">Observações</span>
                        <span className="md:hidden">Obs.</span>
                      </th>
                      <th className="p-3 text-center">Variação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {[...evolucoes].reverse().map((e: any, i: number, arr: any[]) => {
                      const prev = arr[i + 1];
                      const diff = prev ? (e.peso - prev.peso) : null;
                      return (
                        <tr 
                          key={e.id} 
                          className="hover:bg-white/[0.05] cursor-pointer transition-colors group"
                          onClick={() => setSelectedEvo(e)}
                        >
                          <td className="p-3 text-slate-300">
                            <div className="flex items-center gap-3">
                              {e.fotos && Array.isArray(e.fotos) && e.fotos.length > 0 ? (
                                <div className="flex items-center gap-1" onClick={(ev) => ev.stopPropagation()}>
                                  {e.fotos.map((foto: string, fIdx: number) => (
                                    <a 
                                      key={fIdx} 
                                      href={foto} 
                                      data-fancybox={`gallery-${e.id}`}
                                      className={fIdx === 0 ? "flex items-center gap-2 px-2 py-1 bg-brand/10 border border-brand/20 rounded-lg text-brand text-xs font-medium hover:bg-brand/20 transition-colors" : "hidden"}
                                    >
                                      <Camera className="w-3.5 h-3.5" />
                                      {e.fotos.length} {e.fotos.length === 1 ? 'Foto' : 'Fotos'}
                                    </a>
                                  ))}
                                </div>
                              ) : (
                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                                  <Image className="w-3 h-3 text-slate-700" />
                                </div>
                              )}
                              <span>{new Date(e.data).toLocaleDateString('pt-BR')}</span>
                            </div>
                          </td>
                          <td className="p-3 text-center font-bold text-slate-100">{e.peso} kg</td>
                          <td className="p-3 text-center text-accent">{e.medidas?.bf ? `${e.medidas.bf}%` : '—'}</td>
                          <td className="p-3 text-left">
                            {e.observacoes ? (
                              <div className="flex items-center gap-2 text-slate-400 text-xs italic line-clamp-1 max-w-[200px]">
                                <FileText className="w-3 h-3 shrink-0" />
                                {e.observacoes}
                              </div>
                            ) : (
                              <span className="text-slate-700 text-[10px]">Sem notas</span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            {diff !== null ? (
                              <span className={`font-medium ${diff < 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {diff > 0 ? '+' : ''}{diff.toFixed(1)} kg
                              </span>
                            ) : <span className="text-slate-600">—</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== TAB: TREINO ===== */}
      {activeTab === 'treino' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-200">Treinos do Aluno</h2>
            <button onClick={() => setShowTreinoModal(true)} className="flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand-dark text-white rounded-xl text-sm font-medium transition-colors">
              <Plus className="w-4 h-4" />Vincular Treino
            </button>
          </div>

          {!aluno.treinos_vinculados || aluno.treinos_vinculados.length === 0 ? (
            <div className="glass-card p-12 rounded-2xl text-center text-slate-500">Nenhum treino vinculado a este aluno.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {aluno.treinos_vinculados.map((tv: any) => (
                <div key={tv.id} className="glass-card rounded-2xl p-6 relative group border border-white/5 hover:border-brand/30 transition-all">
                  <button 
                    onClick={() => handleDesvincularTreino(tv.treino.id)}
                    className="absolute top-4 right-4 p-2 bg-red-500/10 text-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                    title="Desvincular Treino"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <h3 className="text-lg font-bold text-white mb-1">{tv.treino.nome}</h3>
                  <p className="text-sm text-slate-400 mb-4">{tv.treino.descricao || 'Sem descrição'}</p>
                  <div className="flex items-center gap-2 text-xs font-medium text-brand bg-brand/10 w-fit px-3 py-1.5 rounded-full">
                    <Dumbbell className="w-3.5 h-3.5" />
                    {tv.treino._count?.exercicios || 0} exercícios
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== TAB: OBSERVAÇÕES ===== */}
      {activeTab === 'observacoes' && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-200">Observações do Aluno</h2>
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <p className="text-xs text-slate-500">Anamnese, restrições, histórico de lesões, observações gerais.</p>
            <textarea
              value={observacoes}
              onChange={e => setObservacoes(e.target.value)}
              rows={10}
              placeholder="Ex: Aluno tem histórico de lesão no joelho direito..."
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand transition-colors text-sm text-slate-200 placeholder-slate-600 resize-none"
            />
            <button
              onClick={() => { 
                setSavingObs(true); 
                setTimeout(() => { 
                  setSavingObs(false); 
                  Toast.fire({ icon: 'success', title: 'Observações salvas!' }); 
                }, 500); 
              }}
              disabled={savingObs}
              className="bg-brand hover:bg-brand-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors"
            >
              {savingObs ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar Observações'}
            </button>
          </div>
        </div>
      )}

      {/* BANCO DE ALIMENTOS MODAL */}
      {showFoodList && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col rounded-3xl border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <FileText className="w-6 h-6 text-brand" /> Banco de Alimentos
              </h2>
              <button onClick={() => setShowFoodList(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto divide-y divide-white/5">
              {foodList.map((al) => (
                <button 
                  key={al.id}
                  onClick={() => {
                    setFoodQuery(al.nome);
                    setFoodResult(al);
                    setShowFoodList(false);
                  }}
                  className="w-full py-4 px-2 text-left hover:bg-white/5 flex justify-between items-center transition-colors group"
                >
                  <div>
                    <span className="block font-bold text-slate-200 group-hover:text-brand">{al.nome}</span>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">
                      P: {al.proteina}g | C: {al.carboidrato}g | G: {al.gordura}g | {al.calorias} Kcal
                    </span>
                  </div>
                  <Plus className="w-4 h-4 text-brand opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
              {foodList.length === 0 && (
                <div className="py-12 text-center text-slate-500 italic">O banco está vazio.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL VINCULAR TREINO */}
      {showTreinoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col rounded-3xl border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Dumbbell className="w-6 h-6 text-brand" /> Vincular Treino
              </h2>
              <button onClick={() => setShowTreinoModal(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto divide-y divide-white/5">
              {loadingTreinos ? (
                <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 text-brand animate-spin" /></div>
              ) : allTreinos.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-sm">Você ainda não criou nenhum treino. Vá em "Meus Treinos" primeiro.</div>
              ) : (
                allTreinos.map(t => {
                  const isLinked = aluno.treinos_vinculados?.some((tv: any) => tv.treino_id === t.id);
                  return (
                    <div key={t.id} className="flex items-center justify-between py-4">
                      <div>
                        <p className="font-bold text-slate-200">{t.nome}</p>
                        <p className="text-xs text-slate-500">{t._count?.exercicios || 0} exercícios • {t.descricao}</p>
                      </div>
                      {isLinked ? (
                        <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full uppercase">Vinculado</span>
                      ) : (
                        <button 
                          onClick={() => handleVincularTreino(t.id)}
                          disabled={linkingTreino === t.id}
                          className="bg-brand hover:bg-brand-dark text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                        >
                          {linkingTreino === t.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4"/> Vincular</>}
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
      {/* Modal Detalhes da Avaliação */}
      {selectedEvo && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0f172a] border border-white/10 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Header Modal */}
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div>
                <h2 className="text-xl font-bold text-white">Detalhes da Avaliação</h2>
                <p className="text-sm text-slate-500">{new Date(selectedEvo.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
              </div>
              <button 
                onClick={() => setSelectedEvo(null)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content Modal */}
            <div className="p-6 overflow-y-auto space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">Peso</p>
                  <p className="text-3xl font-black text-white">{selectedEvo.peso} <span className="text-sm font-normal text-slate-500">kg</span></p>
                </div>
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">Gordura (BF)</p>
                  <p className="text-3xl font-black text-accent">{selectedEvo.medidas?.bf || '—'}<span className="text-sm font-normal text-slate-500">%</span></p>
                </div>
              </div>

              {/* Photos Section */}
              {selectedEvo.fotos && selectedEvo.fotos.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Camera className="w-4 h-4 text-brand" /> Fotos do Aluno
                  </h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {selectedEvo.fotos.map((foto: string, idx: number) => (
                      <a 
                        key={idx} 
                        href={foto} 
                        data-fancybox="modal-gallery" 
                        className="aspect-square rounded-xl overflow-hidden border border-white/10 hover:border-brand/50 transition-all hover:scale-[1.02]"
                      >
                        <img src={foto} className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Observations Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-accent" /> Observações do Personal
                </h3>
                <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl">
                  <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {selectedEvo.observacoes || "Nenhuma observação registrada para esta avaliação."}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Modal */}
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

"use client";

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Fancybox } from "@fancyapps/ui";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import Swal from 'sweetalert2';
import {
  ArrowLeft, ArrowRight, Apple, TrendingUp, Dumbbell, Flame,
  Loader2, Search, Plus, Target, Scale, Activity,
  LayoutDashboard, FileText, Egg, Beef, Wheat, Camera, Image, X, Trash2, Edit3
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

  // New Professional Features
  const [showAvaliacaoForm, setShowAvaliacaoForm] = useState(false);
  const [protocolo, setProtocolo] = useState('Pollock 7');
  const [medidas, setMedidas] = useState<any>({
    peso: '', altura: '', pescoco: '', ombro: '', torax: '', cintura: '', 
    abdome: '', quadril: '', braco_dir: '', braco_esq: '', antebraco_dir: '', 
    antebraco_esq: '', coxa_dir: '', coxa_esq: '', panturrilha_dir: '', panturrilha_esq: ''
  });
  const [dobras, setDobras] = useState<any>({
    dobra_tricipital: '', dobra_subescapular: '', dobra_suprailiaca: '', 
    dobra_abdominal: '', dobra_peitoral: '', dobra_axilar_media: '', dobra_coxa: ''
  });
  const [manualBf, setManualBf] = useState('');
  const [avaliacaoObs, setAvaliacaoObs] = useState('');
  const [avaliacaoPhotos, setAvaliacaoPhotos] = useState<File[]>([]);
  const [isUploadingAvaliacao, setIsUploadingAvaliacao] = useState(false);
  const [showMeasuresForm, setShowMeasuresForm] = useState(false);
  const [showFoldsForm, setShowFoldsForm] = useState(false);
  const [showModalMeasures, setShowModalMeasures] = useState(false);

  // Nutrition Goals
  const [nutriGoal, setNutriGoal] = useState<any>(null);
  const [calcData, setCalcData] = useState({ weight: '', height: '', activity: 1.2 });
  const [isCalculatingTDEE, setIsCalculatingTDEE] = useState(false);

  const token = () => localStorage.getItem('fit_token') || '';

  async function fetchAluno() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/alunos/${id}`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) {
        const text = await res.text();
        if (text) setAluno(JSON.parse(text));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { 
    fetchAluno(); 
    fetchNutriGoal();
    Fancybox.bind("[data-fancybox]", {
      // Custom options
    });
    return () => {
      Fancybox.destroy();
    };
  }, [id]);

  useEffect(() => {
    if (nutriGoal && !calcData.weight && !calcData.height) {
      setCalcData({
        weight: nutriGoal.weight ? String(Math.round(nutriGoal.weight)) : '',
        height: nutriGoal.height ? String(Math.round(nutriGoal.height)) : '',
        activity: nutriGoal.activity_level || 1.2
      });
    } else if (aluno && !calcData.weight && !calcData.height) {
       const evolucoes = aluno.evolucoes || [];
       const p = evolucoes.length > 0 ? evolucoes[evolucoes.length - 1].peso : aluno.peso_atual;
       if (p) setCalcData(prev => ({ ...prev, weight: String(Math.round(p)) }));
    }
  }, [nutriGoal, aluno]);

  async function fetchNutriGoal() {
    try {
      const res = await fetch(`${API}/nutricao/aluno/${id}`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) {
        const text = await res.text();
        if (text) setNutriGoal(JSON.parse(text));
      }
    } catch (err) { console.error(err); }
  }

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

  const handleRemoveFood = async (itemId: string) => {
    const result = await Swal.fire({
      title: 'Remover Alimento?',
      text: "Este item será excluído da dieta.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#334155',
      confirmButtonText: 'Sim, remover!',
      cancelButtonText: 'Cancelar',
      background: '#0f172a',
      color: '#f8fafc'
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`${API}/dietas/alimentos/${itemId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token()}` }
        });
        if (res.ok) {
          fetchAluno();
          Toast.fire({ icon: 'success', title: 'Alimento removido.' });
        }
      } catch { Toast.fire({ icon: 'error', title: 'Erro ao remover.' }); }
    }
  };

  const handleUpdateFoodQuantity = async (item: any) => {
    const { value: newQty } = await Swal.fire({
      title: 'Alterar Quantidade',
      input: 'number',
      inputLabel: `Nova quantidade para ${item.alimento.nome} (g)`,
      inputValue: item.quantidade,
      showCancelButton: true,
      confirmButtonText: 'Salvar',
      cancelButtonText: 'Cancelar',
      background: '#0f172a',
      color: '#f8fafc',
      inputValidator: (value) => {
        if (!value || Number(value) <= 0) return 'Digite uma quantidade válida!';
        return null;
      }
    });

    if (newQty) {
      try {
        const res = await fetch(`${API}/dietas/alimentos/${item.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
          body: JSON.stringify({ quantidade: Number(newQty) })
        });
        if (res.ok) {
          fetchAluno();
          Toast.fire({ icon: 'success', title: 'Quantidade atualizada!' });
        }
      } catch { Toast.fire({ icon: 'error', title: 'Erro ao atualizar.' }); }
    }
  };

  const handleAddAvaliacao = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEvo(true);
    try {
      let photoUrls: string[] = [];
      
      // 1. Upload photos first if any
      if (avaliacaoPhotos.length > 0) {
        setIsUploadingAvaliacao(true);
        for (const file of avaliacaoPhotos) {
          const formData = new FormData();
          formData.append('file', file);
          const uploadRes = await fetch(`${API}/uploads`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token()}` },
            body: formData
          });
          if (uploadRes.ok) {
            const uploadData = await uploadRes.json();
            photoUrls.push(uploadData.url);
          }
        }
      }

      // 2. Map measures safely (only if not empty)
      const cleanMedidas = Object.keys(medidas).reduce((acc: any, k) => { 
        if (medidas[k] !== '') acc[k] = Number(medidas[k]); 
        return acc; 
      }, {});
      
      const cleanDobras = Object.keys(dobras).reduce((acc: any, k) => { 
        if (dobras[k] !== '') acc[k] = Number(dobras[k]); 
        return acc; 
      }, {});

      const res = await fetch(`${API}/avaliacoes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({
          aluno_id: id,
          protocolo,
          ...cleanMedidas,
          ...cleanDobras,
          peso: Number(medidas.peso),
          altura: medidas.altura ? Number(medidas.altura) : null,
          percentual_gordura: manualBf ? Number(manualBf) : null,
          observacoes: avaliacaoObs,
          fotos: photoUrls
        })
      });

      if (res.ok) {
        setShowAvaliacaoForm(false);
        setAvaliacaoObs('');
        setAvaliacaoPhotos([]);
        setManualBf('');
        fetchAluno();
        Toast.fire({ icon: 'success', title: 'Avaliação física salva!' });
      }
    } catch (err) {
      console.error(err);
      Toast.fire({ icon: 'error', title: 'Erro ao salvar avaliação.' });
    } finally {
      setSavingEvo(false);
      setIsUploadingAvaliacao(false);
    }
  };

  const handleCalculateTDEE = async () => {
    setIsCalculatingTDEE(true);
    try {
      const res = await fetch(`${API}/nutricao/calcular-tdee/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ 
          weight: Number(calcData.weight), 
          height: Number(calcData.height), 
          activity_level: Number(calcData.activity) 
        })
      });
      if (res.ok) {
        const data = await res.json();
        setNutriGoal({
          ...nutriGoal,
          tdee: data.tdee,
          bmr: data.bmr,
          target_calories: data.tdee
        });
        Toast.fire({ icon: 'success', title: 'TDEE calculado com sucesso!' });
      } else {
        const errData = await res.json().catch(() => ({}));
        Toast.fire({ icon: 'error', title: errData.message || 'Erro ao calcular TDEE.' });
      }
    } catch (err) {
      console.error(err);
      Toast.fire({ icon: 'error', title: 'Erro de conexão.' });
    } finally {
      setIsCalculatingTDEE(false);
    }
  };

  const handleSaveNutriGoal = async () => {
    try {
      const res = await fetch(`${API}/nutricao/aluno/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({
          ...nutriGoal,
          weight: Number(calcData.weight),
          height: Number(calcData.height),
          activity_level: Number(calcData.activity)
        })
      });
      if (res.ok) {
        Toast.fire({ icon: 'success', title: 'Metas nutricionais salvas!' });
        fetchNutriGoal();
      }
    } catch {
      Toast.fire({ icon: 'error', title: 'Erro ao salvar metas.' });
    }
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

  const dieta      = aluno?.dietas?.[0];
  const alimentos  = dieta?.alimentos || [];
  const evolucoes  = aluno?.evolucoes || [];
  const avaliacoes = aluno?.avaliacoes_fisicas || [];
  const treinos    = aluno?.treinos_vinculados || [];

  const latestAvaliacao = [...avaliacoes].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())[0] || null;
  const latestEvolucao  = [...evolucoes].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())[0] || null;

  const currentPeso = latestAvaliacao?.peso || latestEvolucao?.peso || aluno?.peso_atual || '—';
  const currentBf   = latestAvaliacao?.percentual_gordura || latestEvolucao?.medidas?.bf || aluno?.bf_atual || '—';



  const totalKcal = alimentos.reduce((s: number, a: any) => s + ((a.alimento.calorias * a.quantidade) / 100), 0);
  const totalProt = alimentos.reduce((s: number, a: any) => s + ((a.alimento.proteina * a.quantidade) / 100), 0);
  const totalCarb = alimentos.reduce((s: number, a: any) => s + ((a.alimento.carboidrato * a.quantidade) / 100), 0);
  const totalGord = alimentos.reduce((s: number, a: any) => s + ((a.alimento.gordura * a.quantidade) / 100), 0);

  const avatarUrl = aluno.user?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${aluno.user?.name}&backgroundColor=1e3a5f`;

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'visao-geral', label: 'Visão Geral', icon: LayoutDashboard },
    { key: 'dieta', label: 'Nutrição & Macros', icon: Apple },
    { key: 'evolucao', label: 'Avaliação Física', icon: TrendingUp },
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
            <p className="text-lg md:text-2xl font-bold text-slate-100">{currentPeso}<span className="text-[10px] md:text-sm text-slate-500 font-normal"> kg</span></p>
          </div>
          <div className="hidden md:block w-px h-10 bg-white/5" />
          <div className="text-center">
            <p className="text-[10px] md:text-xs text-slate-500 uppercase tracking-wide mb-1 flex items-center justify-center gap-1"><Activity className="w-3 h-3" />BF</p>
            <p className="text-lg md:text-2xl font-bold text-accent">{currentBf}<span className="text-[10px] md:text-sm text-slate-500 font-normal"> %</span></p>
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

      {/* ===== TAB: DIETA (Nutrição & Macros) ===== */}
      {activeTab === 'dieta' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Macro Goals / Calculator */}
            <div className="glass-card rounded-2xl p-6 border border-brand/20">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-brand" /> Metas Nutricionais
                </h3>
                <button 
                  onClick={handleSaveNutriGoal}
                  className="px-4 py-2 bg-brand text-white rounded-xl text-sm font-bold hover:bg-brand-dark transition-all"
                >
                  Salvar Metas
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Calculator */}
                <div className="space-y-4 pr-0 md:pr-6 md:border-r border-white/5">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Calculadora de TDEE</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 uppercase font-bold">Peso (kg)</label>
                      <input 
                        type="number" 
                        value={calcData.weight} 
                        onChange={e => setCalcData({...calcData, weight: e.target.value})}
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 uppercase font-bold">Altura (cm)</label>
                      <input 
                        type="number" 
                        value={calcData.height} 
                        onChange={e => setCalcData({...calcData, height: e.target.value})}
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" 
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">Nível de Atividade</label>
                    <select 
                      value={calcData.activity}
                      onChange={e => setCalcData({...calcData, activity: Number(e.target.value)})}
                      className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand"
                    >
                      <option value={1.2}>Sedentário (Pouco/Sem exercício)</option>
                      <option value={1.375}>Levemente Ativo (1-3 dias/sem)</option>
                      <option value={1.55}>Moderadamente Ativo (3-5 dias/sem)</option>
                      <option value={1.725}>Muito Ativo (6-7 dias/sem)</option>
                      <option value={1.9}>Extremamente Ativo (Atleta/Trabalho pesado)</option>
                    </select>
                  </div>
                  <button 
                    onClick={handleCalculateTDEE}
                    disabled={isCalculatingTDEE}
                    className="w-full py-2 bg-slate-800 text-slate-200 rounded-lg text-xs font-bold hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
                  >
                    {isCalculatingTDEE ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Calcular TDEE & BMR'}
                  </button>
                  
                  {nutriGoal?.tdee && (
                    <div className="p-3 bg-brand/5 border border-brand/10 rounded-xl flex justify-between items-center animate-in zoom-in-95">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Gasto Estimado (TDEE)</p>
                        <p className="text-xl font-black text-brand">{Math.round(nutriGoal.tdee)} <span className="text-xs font-normal">kcal</span></p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Basal (BMR)</p>
                        <p className="text-sm font-bold text-slate-300">{Math.round(nutriGoal.bmr)} <span className="text-[10px] font-normal">kcal</span></p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Goals */}
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Definição de Metas</h4>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 uppercase font-bold flex justify-between">
                        Calorias Alvo
                        <span className="text-brand">{nutriGoal?.target_calories || 0} kcal</span>
                      </label>
                      <input 
                        type="range" 
                        min="1000" max="5000" step="50"
                        value={nutriGoal?.target_calories || 2000}
                        onChange={e => setNutriGoal({...nutriGoal, target_calories: Number(e.target.value)})}
                        className="w-full accent-brand"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-emerald-500 uppercase font-bold">Prot (g)</label>
                        <input 
                          type="number" 
                          value={nutriGoal?.target_protein || ''}
                          onChange={e => setNutriGoal({...nutriGoal, target_protein: Number(e.target.value)})}
                          className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500/50" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-blue-500 uppercase font-bold">Carb (g)</label>
                        <input 
                          type="number" 
                          value={nutriGoal?.target_carbs || ''}
                          onChange={e => setNutriGoal({...nutriGoal, target_carbs: Number(e.target.value)})}
                          className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500/50" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-yellow-500 uppercase font-bold">Gord (g)</label>
                        <input 
                          type="number" 
                          value={nutriGoal?.target_fats || ''}
                          onChange={e => setNutriGoal({...nutriGoal, target_fats: Number(e.target.value)})}
                          className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-yellow-500/50" 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Existing Dieta Display */}
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                <h3 className="font-semibold text-slate-200">Alimentos Prescritos</h3>
                <div className="flex gap-4">
                  <span className="text-xs text-slate-500 flex items-center gap-1"><Flame className="w-3 h-3"/> {Math.round(totalKcal)} / {nutriGoal?.target_calories || 0} kcal</span>
                </div>
              </div>
              {alimentos.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-sm">
                  Nenhum alimento ainda. Use a busca ao lado para adicionar.
                </div>
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-xs text-slate-500 uppercase border-b border-white/5 bg-white/[0.02]">
                          <th className="p-3 text-left">Alimento</th>
                          <th className="p-3 text-center w-24">Qtd</th>
                          <th className="p-3 text-center w-20">Kcal</th>
                          <th className="p-3 text-center w-16 text-emerald-500">P</th>
                          <th className="p-3 text-center w-16 text-blue-500">C</th>
                          <th className="p-3 text-center w-16 text-yellow-500">G</th>
                          <th className="p-3 text-right w-24">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {alimentos.map((item: any) => {
                          const factor = item.quantidade / 100;
                          return (
                            <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                              <td className="p-3 font-medium text-slate-200">{item.alimento.nome}</td>
                              <td className="p-3 text-center text-slate-400">{item.quantidade}g</td>
                              <td className="p-3 text-center text-orange-400 font-medium">{Math.round(item.alimento.calorias * factor)}</td>
                              <td className="p-3 text-center text-emerald-400">{Math.round(item.alimento.proteina * factor)}</td>
                              <td className="p-3 text-center text-blue-400">{Math.round(item.alimento.carboidrato * factor)}</td>
                              <td className="p-3 text-center text-yellow-400">{Math.round(item.alimento.gordura * factor)}</td>
                              <td className="p-3 text-right">
                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => handleUpdateFoodQuantity(item)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-brand transition-colors"><Edit3 className="w-4 h-4" /></button>
                                  <button onClick={() => handleRemoveFood(item.id)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card View */}
                  <div className="md:hidden divide-y divide-white/5">
                    {alimentos.map((item: any) => {
                      const factor = item.quantidade / 100;
                      return (
                        <div key={item.id} className="p-4 space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-bold text-slate-200">{item.alimento.nome}</h4>
                              <p className="text-xs text-slate-500">{item.quantidade}g • {Math.round(item.alimento.calorias * factor)} kcal</p>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => handleUpdateFoodQuantity(item)} className="p-2 bg-white/5 rounded-lg text-slate-400"><Edit3 className="w-4 h-4" /></button>
                              <button onClick={() => handleRemoveFood(item.id)} className="p-2 bg-white/5 rounded-lg text-red-400/70"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-2 text-center">
                              <p className="text-[9px] text-emerald-500 font-bold uppercase">Prot</p>
                              <p className="text-sm font-bold text-slate-200">{Math.round(item.alimento.proteina * factor)}g</p>
                            </div>
                            <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-2 text-center">
                              <p className="text-[9px] text-blue-500 font-bold uppercase">Carb</p>
                              <p className="text-sm font-bold text-slate-200">{Math.round(item.alimento.carboidrato * factor)}g</p>
                            </div>
                            <div className="bg-yellow-500/5 border border-yellow-500/10 rounded-lg p-2 text-center">
                              <p className="text-[9px] text-yellow-500 font-bold uppercase">Gord</p>
                              <p className="text-sm font-bold text-slate-200">{Math.round(item.alimento.gordura * factor)}g</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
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

      {/* ===== TAB: AVALIAÇÃO FÍSICA ===== */}
      {activeTab === 'evolucao' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-200">Protocolos & Medidas</h2>
            <button 
              onClick={() => setShowAvaliacaoForm(!showAvaliacaoForm)} 
              className="flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand-dark text-white rounded-xl text-sm font-medium transition-colors shadow-lg shadow-brand/20"
            >
              <Plus className="w-4 h-4" />Nova Avaliação Profissional
            </button>
          </div>

          {showAvaliacaoForm && (
            <form onSubmit={handleAddAvaliacao} className="glass-card p-6 rounded-2xl border border-brand/20 animate-in slide-in-from-top-2 duration-200 space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
                <div>
                  <h3 className="font-bold text-xl text-white">Nova Avaliação Física</h3>
                  <p className="text-xs text-slate-500">Preencha as medidas para cálculo automático de composição corporal.</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs font-bold text-slate-400 uppercase">Protocolo:</label>
                  <select 
                    value={protocolo}
                    onChange={e => setProtocolo(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs font-bold text-brand outline-none focus:border-brand"
                  >
                    <option value="Pollock 7">Pollock (7 Dobras)</option>
                    <option value="Guedes">Guedes (3 Dobras)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8">
                {/* Resumo Rápido - O que o Personal mais usa */}
                <div className="p-6 bg-brand/5 border border-brand/20 rounded-2xl">
                  <h4 className="text-xs font-black text-brand uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Target className="w-4 h-4" /> Resumo Essencial
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-bold uppercase">Peso (kg) *</label>
                      <input 
                        type="number" step="0.1" required
                        value={medidas.peso} 
                        onChange={e => setMedidas({...medidas, peso: e.target.value})}
                        placeholder="Ex: 85.5"
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-lg font-bold text-white outline-none focus:border-brand" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-bold uppercase">Altura (cm)</label>
                      <input 
                        type="number" step="1" 
                        value={medidas.altura} 
                        onChange={e => setMedidas({...medidas, altura: e.target.value})}
                        placeholder="Ex: 175"
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-lg font-bold text-white outline-none focus:border-brand" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-bold uppercase flex justify-between">
                        Gordura (BF%)
                        <span className="text-[10px] text-slate-500 font-normal normal-case">Manual ou via dobras abaixo</span>
                      </label>
                      <input 
                        type="number" step="0.1" 
                        value={manualBf} 
                        onChange={e => setManualBf(e.target.value)}
                        placeholder="Ex: 15.4"
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-lg font-bold text-accent outline-none focus:border-accent" 
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Detalhes Antropométricos (Opcional) */}
                  <div className="space-y-4">
                    <button 
                      type="button"
                      onClick={() => setShowMeasuresForm(!showMeasuresForm)}
                      className="w-full flex items-center justify-between text-xs font-black text-slate-500 uppercase tracking-widest border-l-2 border-slate-700 pl-2 hover:text-slate-300 transition-colors"
                    >
                      Medidas de Perímetro (Opcional)
                      <span className="text-brand text-[10px] font-bold">{showMeasuresForm ? '— Minimizar' : '+ Expandir'}</span>
                    </button>
                    {showMeasuresForm && (
                      <div className="grid grid-cols-2 gap-3 animate-in slide-in-from-top-2 duration-200">
                        {['pescoco', 'ombro', 'torax', 'cintura', 'abdome', 'quadril', 'braco_dir', 'braco_esq', 'coxa_dir', 'coxa_esq', 'panturrilha_dir', 'panturrilha_esq'].map(field => (
                          <div key={field} className="space-y-1">
                            <label className="text-[10px] text-slate-500 uppercase font-bold">{field.replace('_', ' ')}</label>
                            <input 
                              type="number" step="0.1" 
                              value={medidas[field]} 
                              onChange={e => setMedidas({...medidas, [field]: e.target.value})}
                              className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand" 
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Dobras Cutâneas (Opcional) */}
                  <div className="space-y-4">
                    <button 
                      type="button"
                      onClick={() => setShowFoldsForm(!showFoldsForm)}
                      className="w-full flex items-center justify-between text-xs font-black text-slate-500 uppercase tracking-widest border-l-2 border-slate-700 pl-2 hover:text-slate-300 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        Dobras Cutâneas (mm)
                        <span className="text-[10px] text-brand font-bold uppercase">({protocolo})</span>
                      </div>
                      <span className="text-brand text-[10px] font-bold">{showFoldsForm ? '— Minimizar' : '+ Expandir'}</span>
                    </button>
                    {showFoldsForm && (
                      <div className="grid grid-cols-1 gap-2 animate-in slide-in-from-top-2 duration-200">
                        {['dobra_tricipital', 'dobra_subescapular', 'dobra_suprailiaca', 'dobra_abdominal', 'dobra_peitoral', 'dobra_axilar_media', 'dobra_coxa'].map(field => (
                          <div key={field} className="flex items-center justify-between gap-4 p-2 hover:bg-white/[0.02] rounded-lg transition-colors">
                            <label className="text-[10px] text-slate-400 uppercase font-bold">{field.replace('dobra_', '').replace('_', ' ')}</label>
                            <input 
                              type="number" step="0.1" 
                              value={dobras[field]} 
                              onChange={e => setDobras({...dobras, [field]: e.target.value})}
                              className="w-20 bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-sm outline-none focus:border-brand text-right" 
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Fotos e Observações */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-white/5">
                  <div className="space-y-4">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Camera className="w-4 h-4" /> Fotos da Evolução
                    </h4>
                    <div className="flex flex-wrap gap-4">
                      {avaliacaoPhotos.map((f, i) => {
                        const url = URL.createObjectURL(f);
                        return (
                          <div key={i} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-white/10 group shadow-lg">
                            <a href={url} data-fancybox="new-assessment-gallery" className="w-full h-full block">
                              <img src={url} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Search className="w-6 h-6 text-white" />
                              </div>
                            </a>
                            <button 
                              type="button"
                              onClick={() => {
                                setAvaliacaoPhotos(avaliacaoPhotos.filter((_, idx) => idx !== i));
                                URL.revokeObjectURL(url);
                              }}
                              className="absolute top-1.5 right-1.5 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-xl"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                      {avaliacaoPhotos.length < 6 && (
                        <label className="w-24 h-24 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-brand/50 hover:bg-brand/5 transition-all group">
                          <Plus className="w-6 h-6 text-slate-500 group-hover:text-brand group-hover:scale-110 transition-all" />
                          <span className="text-[9px] text-slate-500 font-bold uppercase mt-1">Add Foto</span>
                          <input 
                            type="file" multiple accept="image/*" className="hidden" 
                            onChange={e => {
                              if (e.target.files) setAvaliacaoPhotos([...avaliacaoPhotos, ...Array.from(e.target.files)]);
                            }}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Observações Técnicas
                    </h4>
                    <textarea 
                      value={avaliacaoObs}
                      onChange={e => setAvaliacaoObs(e.target.value)}
                      placeholder="Relate como foi o treino, pontos de melhoria, etc..."
                      className="w-full h-24 bg-slate-900 border border-white/10 rounded-xl p-4 text-sm text-slate-300 outline-none focus:border-brand resize-none"
                    />
                  </div>
                </div>

                {/* Submit */}
                <div className="pt-6 flex flex-col md:flex-row gap-4 items-center justify-between border-t border-white/5">
                  <p className="text-[10px] text-slate-500 max-w-xs text-center md:text-left">
                    Se você não preencher as dobras, o sistema usará o **BF% Manual**. Se preencher as 7 dobras, o BF% será calculado automaticamente via Pollock.
                  </p>
                  <div className="flex gap-4 w-full md:w-auto">
                    <button type="button" onClick={() => setShowAvaliacaoForm(false)} className="px-8 py-3 text-slate-400 font-bold text-sm hover:text-white transition-colors">Cancelar</button>
                    <button type="submit" disabled={savingEvo || isUploadingAvaliacao} className="flex-1 md:flex-none px-12 py-3 bg-brand text-white rounded-xl font-bold text-sm shadow-lg shadow-brand/20 flex items-center justify-center gap-2 hover:bg-brand-dark transition-all">
                      {savingEvo || isUploadingAvaliacao ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar Avaliação Completa'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* List of Assessments */}
          <div className="grid grid-cols-1 gap-4">
            {!aluno.avaliacoes_fisicas || aluno.avaliacoes_fisicas.length === 0 ? (
              <div className="glass-card p-12 rounded-2xl text-center text-slate-500">Nenhuma avaliação profissional registrada.</div>
            ) : (
              aluno.avaliacoes_fisicas.map((av: any) => (
                <div 
                  key={av.id} 
                  onClick={() => setSelectedEvo(av)}
                  className="glass-card p-6 rounded-2xl border border-white/5 hover:border-brand/30 hover:bg-white/[0.02] cursor-pointer transition-all flex flex-col md:flex-row gap-6 group"
                >
                  <div className="md:w-48 shrink-0 flex flex-col justify-center border-b md:border-b-0 md:border-r border-white/5 pb-4 md:pb-0">
                    <p className="text-xs text-slate-500 font-bold uppercase mb-1">Data da Avaliação</p>
                    <p className="text-xl font-black text-white">{new Date(av.data).toLocaleDateString('pt-BR')}</p>
                    <span className="mt-2 text-[10px] text-brand font-bold bg-brand/10 px-2 py-1 rounded-full w-fit uppercase">{av.protocolo || 'Manual'}</span>
                  </div>

                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Gordura Corporal</p>
                      <p className="text-2xl font-black text-accent">{av.percentual_gordura}%</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Massa Magra</p>
                      <p className="text-2xl font-black text-emerald-500">{av.massa_magra} <span className="text-xs font-normal">kg</span></p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Massa Gorda</p>
                      <p className="text-2xl font-black text-red-500">{av.massa_gorda} <span className="text-xs font-normal">kg</span></p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Peso Total</p>
                      <p className="text-2xl font-black text-white">{av.peso} <span className="text-xs font-normal">kg</span></p>
                    </div>
                  </div>

                  <button className="self-center p-2 bg-white/5 group-hover:bg-brand group-hover:text-white rounded-lg text-slate-500 transition-all">
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">Peso</p>
                  <p className="text-xl font-black text-white">{selectedEvo.peso} <span className="text-xs font-normal text-slate-500">kg</span></p>
                </div>
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">Gordura (BF)</p>
                  <p className="text-xl font-black text-accent">{selectedEvo.percentual_gordura || '—'}<span className="text-xs font-normal text-slate-500">%</span></p>
                </div>
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">M. Magra</p>
                  <p className="text-xl font-black text-emerald-500">{selectedEvo.massa_magra || '—'}<span className="text-xs font-normal text-slate-500">kg</span></p>
                </div>
                <div className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">M. Gorda</p>
                  <p className="text-xl font-black text-red-500">{selectedEvo.massa_gorda || '—'}<span className="text-xs font-normal text-slate-500">kg</span></p>
                </div>
              </div>

              {/* Perímetros e Dobras Detalhados (Collapsible) */}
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

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Image, Platform, TextInput, Alert, Modal,
  KeyboardAvoidingView, FlatList
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft, Apple, TrendingUp, Dumbbell, Flame,
  Plus, Target, Scale, Activity, FileText, Trash2,
  ChevronRight, LayoutDashboard, Beef, Wheat, Egg,
  Search, Edit3, Loader2, ChevronDown, X, Camera
} from 'lucide-react-native';
import { API_URL } from '../config/api';

type Tab = 'visao-geral' | 'dieta' | 'evolucao' | 'treino' | 'observacoes';

const ACTIVITY_OPTIONS = [
  { label: 'Sedentário (Pouco/Sem exercício)',        value: 1.2   },
  { label: 'Levemente Ativo (1-3 dias/sem)',           value: 1.375 },
  { label: 'Moderadamente Ativo (3-5 dias/sem)',       value: 1.55  },
  { label: 'Muito Ativo (6-7 dias/sem)',               value: 1.725 },
  { label: 'Extremamente Ativo (Atleta/Trabalho pesado)', value: 1.9 },
];

export default function AlunoDetailScreen({ route, navigation }: any) {
  const { alunoId } = route.params;
  const [aluno, setAluno]           = useState<any>(null);
  const [loading, setLoading]       = useState(true);
  const [activeTab, setActiveTab]   = useState<Tab>('visao-geral');
  const [observacoes, setObservacoes] = useState('');
  const [nutriGoal, setNutriGoal]   = useState<any>(null);

  // TDEE calculator
  const [calcData, setCalcData]   = useState({ weight: '', height: '', activity: 1.2 });
  const [isCalculatingTDEE, setIsCalculatingTDEE] = useState(false);
  const [showActivityPicker, setShowActivityPicker] = useState(false);

  // Food search
  const [foodQuery, setFoodQuery]       = useState('');
  const [isSearching, setIsSearching]   = useState(false);
  const [foodResult, setFoodResult]     = useState<any>(null);
  const [suggestions, setSuggestions]   = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [quantity, setQuantity]         = useState(100);
  const [isAdding, setIsAdding]         = useState(false);
  const [isSavingNutri, setIsSavingNutri] = useState(false);

  // Inline food edit
  const [editingFoodId, setEditingFoodId] = useState<string | null>(null);
  const [editQty, setEditQty]             = useState('');

  // Physical Evaluation Form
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
  const [isSavingAvaliacao, setIsSavingAvaliacao] = useState(false);

  // Eval Detail Modal
  const [selectedEval, setSelectedEval] = useState<any>(null);
  const [showMeasuresInModal, setShowMeasuresInModal] = useState(false);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);

  // Form Sections Visibility
  const [formShowMeasures, setFormShowMeasures] = useState(false);
  const [formShowDobras, setFormShowDobras] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [showProtocolPicker, setShowProtocolPicker] = useState(false);

  const debounceRef = useRef<any>(null);

  useEffect(() => { fetchAluno(); fetchNutriGoal(); }, [alunoId]);

  useEffect(() => {
    if (nutriGoal && !calcData.weight && !calcData.height) {
      setCalcData(prev => ({
        ...prev,
        weight: nutriGoal.weight ? String(Math.round(nutriGoal.weight)) : prev.weight,
        height: nutriGoal.height ? String(Math.round(nutriGoal.height)) : prev.height,
        activity: nutriGoal.activity_level || prev.activity,
      }));
    } else if (aluno) {
      const sortedEvals = [...(aluno.avaliacoes_fisicas || [])].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
      const sortedEvos  = [...(aluno.evolucoes || [])].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
      
      const latestEval = sortedEvals[0] || null;
      const latestEvo  = sortedEvos[0] || null;
      
      const p = latestEval?.peso || latestEvo?.peso || aluno.peso_atual;
      const h = latestEval?.altura || aluno.altura_inicial || '';
      
      setCalcData(prev => ({
        ...prev,
        weight: (!prev.weight || prev.weight === '0') && p ? String(Math.round(p)) : prev.weight,
        height: (!prev.height || prev.height === '0') && h ? String(Math.round(h)) : prev.height,
      }));
    }
  }, [aluno, nutriGoal]);

  // Debounced suggestions
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (foodQuery.length > 1 && foodQuery !== foodResult?.nome) {
      debounceRef.current = setTimeout(async () => {
        try {
          const token = await AsyncStorage.getItem('token');
          const res = await fetch(`${API_URL}/dietas/alimentos?search=${encodeURIComponent(foodQuery)}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setSuggestions(data.slice(0, 5));
            setShowSuggestions(true);
          }
        } catch {}
      }, 300);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [foodQuery]);

  const fetchAluno = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/alunos/${alunoId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAluno(data);
        setObservacoes(data.observacoes || '');
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchNutriGoal = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/nutricao/aluno/${alunoId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setNutriGoal(await res.json());
    } catch {}
  };

  const handleCalculateTDEE = async () => {
    if (!calcData.weight || !calcData.height) {
      Alert.alert('Atenção', 'Informe peso e altura.');
      return;
    }
    setIsCalculatingTDEE(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/nutricao/calcular-tdee/${alunoId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          weight: Number(calcData.weight),
          height: Number(calcData.height),
          activity_level: calcData.activity,
        })
      });
      if (res.ok) {
        const data = await res.json();
        setNutriGoal((prev: any) => ({
          ...prev,
          ...data,
          tdee: Math.round(data.tdee),
          bmr: Math.round(data.bmr),
          target_calories: Math.round(data.target_calories || data.tdee)
        }));
      }
    } catch {
      if (Platform.OS === 'web') alert('Erro: Falha ao calcular TDEE.');
      else Alert.alert('Erro', 'Falha ao calcular TDEE.');
    }
    finally { setIsCalculatingTDEE(false); }
  };

  const handleSaveNutriGoal = async () => {
    setIsSavingNutri(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/nutricao/aluno/${alunoId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          target_calories: Math.round(nutriGoal?.target_calories || 2000),
          target_protein:  Math.round(nutriGoal?.target_protein  || 0),
          target_carbs:    Math.round(nutriGoal?.target_carbs     || 0),
          target_fats:     Math.round(nutriGoal?.target_fats      || 0),
          tdee:            nutriGoal?.tdee,
          bmr:             nutriGoal?.bmr,
          weight:          Number(calcData.weight),
          height:          Number(calcData.height),
          activity_level:  calcData.activity,
        })
      });
      if (res.ok) {
        if (Platform.OS === 'web') alert('Sucesso: Metas nutricionais salvas!');
        else Alert.alert('Sucesso', 'Metas nutricionais salvas!');
        fetchNutriGoal();
      } else {
        if (Platform.OS === 'web') alert('Erro: Falha ao salvar metas no servidor.');
        else Alert.alert('Erro', 'Falha ao salvar metas no servidor.');
      }
    } catch (err) {
      console.error(err);
      if (Platform.OS === 'web') alert('Erro: Falha ao salvar metas.');
      else Alert.alert('Erro', 'Falha ao salvar metas.');
    } finally {
      setIsSavingNutri(false);
    }
  };

  const handleFoodSearch = async () => {
    if (!foodQuery.trim()) return;
    setIsSearching(true);
    setFoodResult(null);
    setShowSuggestions(false);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/dietas/alimentos/buscar?nome=${encodeURIComponent(foodQuery)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setFoodResult(await res.json());
      else Alert.alert('Não encontrado', 'Nenhum alimento encontrado.');
    } catch { Alert.alert('Erro', 'Falha na busca.'); }
    finally { setIsSearching(false); }
  };

  const handleAddFood = async () => {
    if (!foodResult || !aluno?.dietas?.[0]) {
      Alert.alert('Atenção', 'Aluno sem dieta vinculada.');
      return;
    }
    setIsAdding(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const dietaId = aluno.dietas[0].id;
      const res = await fetch(`${API_URL}/dietas/${dietaId}/alimentos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ alimento_id: foodResult.id, quantidade: quantity })
      });
      if (res.ok) {
        setFoodResult(null);
        setFoodQuery('');
        fetchAluno();
        Alert.alert('Sucesso', 'Alimento adicionado!');
      }
    } catch { Alert.alert('Erro', 'Falha ao adicionar.'); }
    finally { setIsAdding(false); }
  };

  const handleRemoveFood = async (itemId: string) => {
    Alert.alert('Remover Alimento?', 'Este item será excluído da dieta.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover', style: 'destructive', onPress: async () => {
          const token = await AsyncStorage.getItem('token');
          const res = await fetch(`${API_URL}/dietas/alimentos/${itemId}`, {
            method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) fetchAluno();
        }
      }
    ]);
  };

  const handleSaveEditQty = async (itemId: string) => {
    const qty = Number(editQty);
    if (!qty || qty <= 0) { Alert.alert('Inválido', 'Digite uma quantidade válida.'); return; }
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/dietas/alimentos/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ quantidade: qty })
      });
      if (res.ok) { setEditingFoodId(null); fetchAluno(); }
    } catch { Alert.alert('Erro', 'Falha ao atualizar.'); }
  };

  const handleSaveAvaliacao = async () => {
    if (!medidas.peso) {
      if (Platform.OS === 'web') alert('Atenção: O peso é obrigatório.');
      else Alert.alert('Atenção', 'O peso é obrigatório.');
      return;
    }
    setIsSavingAvaliacao(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const cleanMedidas = Object.keys(medidas).reduce((acc: any, k) => { 
        if (medidas[k] !== '') acc[k] = Number(medidas[k]); 
        return acc; 
      }, {});
      const cleanDobras = Object.keys(dobras).reduce((acc: any, k) => { 
        if (dobras[k] !== '') acc[k] = Number(dobras[k]); 
        return acc; 
      }, {});

      const res = await fetch(`${API_URL}/avaliacoes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          aluno_id: alunoId,
          protocolo,
          ...cleanMedidas,
          ...cleanDobras,
          percentual_gordura: manualBf ? Number(manualBf) : null,
          observacoes: avaliacaoObs,
        })
      });

      if (res.ok) {
        if (Platform.OS === 'web') alert('Sucesso: Avaliação física salva!');
        else Alert.alert('Sucesso', 'Avaliação física salva!');
        setShowAvaliacaoForm(false);
        fetchAluno();
      }
    } catch {
      if (Platform.OS === 'web') alert('Erro: Falha ao salvar avaliação.');
      else Alert.alert('Erro', 'Falha ao salvar avaliação.');
    } finally {
      setIsSavingAvaliacao(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      const uris = result.assets.map(asset => asset.uri);
      setSelectedPhotos([...selectedPhotos, ...uris]);
    }
  };

  const handleSaveNotes = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/alunos/${alunoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ observacoes })
      });
      if (res.ok) Alert.alert('Sucesso', 'Observações salvas!');
    } catch { Alert.alert('Erro', 'Falha ao salvar.'); }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  const dieta      = aluno?.dietas?.[0];
  const alimentos  = dieta?.alimentos || [];
  const evolucoes  = aluno?.evolucoes || [];
  const avaliacoes = aluno?.avaliacoes_fisicas || [];
  const treinos    = aluno?.treinos_vinculados || [];

  const totalKcal = alimentos.reduce((s: number, a: any) => s + ((a.alimento.calorias    * a.quantidade) / 100), 0);
  const totalProt = alimentos.reduce((s: number, a: any) => s + ((a.alimento.proteina    * a.quantidade) / 100), 0);
  const totalCarb = alimentos.reduce((s: number, a: any) => s + ((a.alimento.carboidrato * a.quantidade) / 100), 0);
  const totalGord = alimentos.reduce((s: number, a: any) => s + ((a.alimento.gordura     * a.quantidade) / 100), 0);

  const avatarUrl  = aluno?.user?.avatar_url ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(aluno?.user?.name || 'A')}&backgroundColor=1e3a5f`;
  const sortedAvaliacoes = [...avaliacoes].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  const sortedEvolucoes  = [...evolucoes].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  const latestAvaliacao = sortedAvaliacoes[0] || null;
  const latestEvolucao  = sortedEvolucoes[0] || null;

  const pesoAtual = latestAvaliacao?.peso || latestEvolucao?.peso || aluno?.peso_atual;
  const bfAtual   = latestAvaliacao?.percentual_gordura || latestEvolucao?.medidas?.bf || aluno?.bf_atual;

  const currentActivity = ACTIVITY_OPTIONS.find(o => o.value === calcData.activity) || ACTIVITY_OPTIONS[0];

  const TABS: { key: Tab; label: string; Icon: any }[] = [
    { key: 'visao-geral',   label: 'Visão Geral',      Icon: LayoutDashboard },
    { key: 'dieta',         label: 'Nutrição & Macros', Icon: Apple },
    { key: 'evolucao',      label: 'Avaliação Física',  Icon: TrendingUp },
    { key: 'treino',        label: 'Treino',            Icon: Dumbbell },
    { key: 'observacoes',   label: 'Observações',       Icon: FileText },
  ];

  return (
    <View style={styles.container}>
      {/* Breadcrumb Header */}
      <View style={styles.breadcrumb}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={20} color="#94a3b8" />
        </TouchableOpacity>
        <Text style={styles.breadcrumbText}>Alunos</Text>
        <Text style={styles.breadcrumbSep}>/</Text>
        <Text style={styles.breadcrumbCurrent}>{aluno?.user?.name}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[1]} keyboardShouldPersistTaps="handled">
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          <Text style={styles.alunoName}>{aluno?.user?.name}</Text>
          <Text style={styles.alunoEmail}>{aluno?.user?.email}</Text>
          <View style={styles.objBadge}>
            <Target size={12} color="#3b82f6" />
            <Text style={styles.objText}>{aluno?.objetivo || 'Sem objetivo definido'}</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={styles.statLabelRow}>
                <Scale size={10} color="#475569" />
                <Text style={styles.statLabel}>PESO</Text>
              </View>
              <Text style={styles.statValue}>{pesoAtual || '—'}<Text style={styles.statUnit}> kg</Text></Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <View style={styles.statLabelRow}>
                <Activity size={10} color="#475569" />
                <Text style={styles.statLabel}>BF</Text>
              </View>
              <Text style={[styles.statValue, { color: '#10b981' }]}>{bfAtual || '—'}<Text style={styles.statUnit}> %</Text></Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <View style={styles.statLabelRow}>
                <Flame size={10} color="#475569" />
                <Text style={styles.statLabel}>KCAL</Text>
              </View>
              <Text style={[styles.statValue, { color: '#fb923c' }]}>{Math.round(totalKcal) || '—'}</Text>
            </View>
          </View>
        </View>

        {/* Tabs Bar — sticky */}
        <View style={styles.tabsWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
            {TABS.map(({ key, label, Icon }) => (
              <TouchableOpacity
                key={key}
                onPress={() => setActiveTab(key)}
                style={[styles.tabBtn, activeTab === key && styles.tabBtnActive]}
              >
                <Icon size={14} color={activeTab === key ? '#fff' : '#64748b'} />
                <Text style={[styles.tabLabel, activeTab === key && styles.tabLabelActive]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── VISÃO GERAL ── */}
        {activeTab === 'visao-geral' && (
          <View style={styles.tabContent}>
            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <Flame size={16} color="#fb923c" />
                <Text style={styles.cardTitle}>Nutrição Diária</Text>
              </View>
              {alimentos.length === 0 ? (
                <Text style={styles.emptyText}>Nenhum alimento cadastrado ainda.</Text>
              ) : (
                <View style={styles.macroList}>
                  {[
                    { label: 'Calorias',    val: Math.round(totalKcal), unit: 'kcal', color: '#fb923c', Icon: Flame },
                    { label: 'Proteína',    val: Math.round(totalProt), unit: 'g',    color: '#34d399', Icon: Beef  },
                    { label: 'Carboidrato', val: Math.round(totalCarb), unit: 'g',    color: '#60a5fa', Icon: Wheat },
                    { label: 'Gordura',     val: Math.round(totalGord), unit: 'g',    color: '#fbbf24', Icon: Egg   },
                  ].map(m => (
                    <View key={m.label} style={styles.macroRow}>
                      <View style={styles.macroLeft}>
                        <m.Icon size={14} color={m.color} />
                        <Text style={styles.macroLabel}>{m.label}</Text>
                      </View>
                      <Text style={[styles.macroVal, { color: m.color }]}>
                        {m.val} <Text style={styles.macroUnit}>{m.unit}</Text>
                      </Text>
                    </View>
                  ))}
                </View>
              )}
              <TouchableOpacity onPress={() => setActiveTab('evolucao')}>
                <Text style={styles.linkText}>Fazer nova avaliação →</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <TrendingUp size={16} color="#3b82f6" />
                <Text style={styles.cardTitle}>Histórico de Avaliações</Text>
              </View>
              {evolucoes.length === 0 ? (
                <Text style={styles.emptyText}>Nenhum registro ainda.</Text>
              ) : (
                [...evolucoes].reverse().slice(0, 3).map((e: any) => (
                  <View key={e.id} style={styles.historyRow}>
                    <Text style={styles.historyDate}>{new Date(e.data).toLocaleDateString('pt-BR')}</Text>
                    <Text style={styles.historyVal}>{e.peso} kg</Text>
                    {e.medidas?.bf && <Text style={styles.historyBf}>{e.medidas.bf}% BF</Text>}
                  </View>
                ))
              )}
              <TouchableOpacity onPress={() => setActiveTab('evolucao')}>
                <Text style={styles.linkText}>Ver todas avaliações →</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <Scale size={16} color="#10b981" />
                <Text style={styles.cardTitle}>Dados do Aluno</Text>
              </View>
              {[
                { label: 'E-mail',       val: aluno?.user?.email },
                { label: 'Objetivo',     val: aluno?.objetivo || '—' },
                { label: 'Peso Inicial', val: aluno?.peso_atual ? `${aluno.peso_atual} kg` : '—' },
                { label: 'BF Inicial',   val: aluno?.bf_atual   ? `${aluno.bf_atual}%`    : '—' },
                { label: 'Registros',    val: `${evolucoes.length} check-ins` },
                { label: 'Alimentos',    val: `${alimentos.length} na dieta` },
              ].map(item => (
                <View key={item.label} style={styles.dataRow}>
                  <Text style={styles.dataLabel}>{item.label}</Text>
                  <Text style={styles.dataVal} numberOfLines={1}>{item.val}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── NUTRIÇÃO & MACROS ── */}
        {activeTab === 'dieta' && (
          <View style={styles.tabContent}>

            {/* Metas Nutricionais */}
            <View style={[styles.card, { borderColor: '#3b82f620' }]}>
              <View style={styles.cardTitleRow}>
                <Target size={16} color="#3b82f6" />
                <Text style={[styles.cardTitle, { flex: 1 }]}>Metas Nutricionais</Text>
                <TouchableOpacity 
                style={[styles.saveMetasBtn, isSavingNutri && { opacity: 0.7 }]} 
                onPress={handleSaveNutriGoal}
                disabled={isSavingNutri}
              >
                <Text style={styles.saveMetasBtnText}>
                  {isSavingNutri ? 'Salvando...' : 'Salvar Metas'}
                </Text>
              </TouchableOpacity>
              </View>

              {/* TDEE Calculator */}
              <Text style={styles.sectionLabel}>CALCULADORA DE TDEE</Text>
              <View style={styles.inputRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>PESO (KG)</Text>
                  <TextInput
                    style={styles.calcInput}
                    keyboardType="numeric"
                    value={calcData.weight}
                    onChangeText={v => setCalcData(p => ({ ...p, weight: v }))}
                    placeholderTextColor="#334155"
                    placeholder="0"
                  />
                </View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>ALTURA (CM)</Text>
                  <TextInput
                    style={styles.calcInput}
                    keyboardType="numeric"
                    value={calcData.height}
                    onChangeText={v => setCalcData(p => ({ ...p, height: v }))}
                    placeholderTextColor="#334155"
                    placeholder="0"
                  />
                </View>
              </View>

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>NÍVEL DE ATIVIDADE</Text>
              <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowActivityPicker(true)}>
                <Text style={styles.pickerBtnText} numberOfLines={1}>{currentActivity.label}</Text>
                <ChevronDown size={16} color="#475569" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.calcBtn, isCalculatingTDEE && { opacity: 0.6 }]}
                onPress={handleCalculateTDEE}
                disabled={isCalculatingTDEE}
              >
                {isCalculatingTDEE
                  ? <ActivityIndicator size="small" color="#94a3b8" />
                  : <Text style={styles.calcBtnText}>Calcular TDEE & BMR</Text>
                }
              </TouchableOpacity>

              {nutriGoal?.tdee && (
                <View style={styles.tdeeResult}>
                  <View>
                    <Text style={styles.tdeeLabel}>GASTO ESTIMADO (TDEE)</Text>
                    <Text style={styles.tdeeVal}>
                      {Math.round(nutriGoal.tdee)}{' '}
                      <Text style={styles.tdeeUnit}>kcal</Text>
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.tdeeLabel}>BASAL (BMR)</Text>
                    <Text style={styles.bmrVal}>
                      {Math.round(nutriGoal.bmr)}{' '}
                      <Text style={styles.tdeeUnit}>kcal</Text>
                    </Text>
                  </View>
                </View>
              )}

              {/* Goals Definition */}
              <Text style={[styles.sectionLabel, { marginTop: 20 }]}>DEFINIÇÃO DE METAS</Text>

              <View style={styles.caloriesRow}>
                <Text style={styles.inputLabel}>CALORIAS ALVO</Text>
                <Text style={styles.caloriesVal}>{Math.round(nutriGoal?.target_calories || 0)} KCAL</Text>
              </View>
              <View style={styles.caloriesStepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  activeOpacity={0.7}
                  onPress={() => setNutriGoal((p: any) => ({ ...p, target_calories: Math.max(0, Math.round(p?.target_calories || 2000) - 50) }))}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>
                <TextInput
                  style={styles.caloriesInput}
                  keyboardType="numeric"
                  value={String(nutriGoal?.target_calories !== undefined ? Math.round(nutriGoal.target_calories) : '')}
                  onChangeText={v => {
                    const val = v === '' ? 0 : parseInt(v);
                    setNutriGoal((p: any) => ({ ...p, target_calories: isNaN(val) ? 0 : val }));
                  }}
                  placeholder="0"
                  placeholderTextColor="#3b82f640"
                />
                <TouchableOpacity
                  style={styles.stepBtn}
                  activeOpacity={0.7}
                  onPress={() => setNutriGoal((p: any) => ({ ...p, target_calories: Math.round(p?.target_calories || 2000) + 50 }))}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.macroGoalsRow}>
                {[
                  { key: 'target_protein', label: 'PROT (G)', color: '#34d399' },
                  { key: 'target_carbs',   label: 'CARB (G)', color: '#60a5fa' },
                  { key: 'target_fats',    label: 'GORD (G)', color: '#fbbf24' },
                ].map(g => (
                  <View key={g.key} style={{ flex: 1, marginHorizontal: 4 }}>
                    <Text style={[styles.inputLabel, { color: g.color }]}>{g.label}</Text>
                    <TextInput
                      style={[styles.calcInput, { borderColor: `${g.color}30` }]}
                      keyboardType="numeric"
                      value={String(nutriGoal?.[g.key] !== undefined ? Math.round(nutriGoal[g.key]) : '')}
                      onChangeText={v => {
                        const val = v === '' ? 0 : parseInt(v);
                        setNutriGoal((p: any) => ({ ...p, [g.key]: isNaN(val) ? 0 : val }));
                      }}
                      placeholderTextColor="#334155"
                      placeholder="0"
                    />
                  </View>
                ))}
              </View>
            </View>

            {/* Alimentos Prescritos */}
            <View style={styles.card}>
              <View style={styles.foodListHeader}>
                <Text style={styles.cardTitle}>Alimentos Prescritos</Text>
                <View style={styles.foodKcalBadge}>
                  <Flame size={12} color="#fb923c" />
                  <Text style={styles.foodKcalText}>
                    {Math.round(totalKcal)} / {nutriGoal?.target_calories || 0} kcal
                  </Text>
                </View>
              </View>

              {alimentos.length === 0 ? (
                <Text style={[styles.emptyText, { paddingVertical: 16, textAlign: 'center' }]}>
                  Nenhum alimento ainda. Use a busca abaixo para adicionar.
                </Text>
              ) : (
                alimentos.map((item: any) => {
                  const factor = item.quantidade / 100;
                  const isEditing = editingFoodId === item.id;
                  return (
                    <View key={item.id} style={styles.foodCard}>
                      <View style={styles.foodCardHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.foodName}>{item.alimento.nome}</Text>
                          {isEditing ? (
                            <View style={styles.inlineEditRow}>
                              <TextInput
                                style={styles.inlineEditInput}
                                keyboardType="numeric"
                                value={editQty}
                                onChangeText={setEditQty}
                                autoFocus
                                placeholder="g"
                                placeholderTextColor="#475569"
                              />
                              <Text style={styles.inlineEditUnit}>g</Text>
                              <TouchableOpacity style={styles.inlineSaveBtn} onPress={() => handleSaveEditQty(item.id)}>
                                <Text style={styles.inlineSaveBtnText}>OK</Text>
                              </TouchableOpacity>
                              <TouchableOpacity onPress={() => setEditingFoodId(null)} style={{ padding: 4 }}>
                                <X size={14} color="#475569" />
                              </TouchableOpacity>
                            </View>
                          ) : (
                            <Text style={styles.foodSub}>
                              {item.quantidade}g • {Math.round(item.alimento.calorias * factor)} kcal
                            </Text>
                          )}
                        </View>
                        <View style={styles.foodActions}>
                          <TouchableOpacity
                            style={styles.foodActionBtn}
                            onPress={() => { setEditingFoodId(item.id); setEditQty(String(item.quantidade)); }}
                          >
                            <Edit3 size={14} color="#94a3b8" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.foodActionBtn, styles.foodActionBtnRed]}
                            onPress={() => handleRemoveFood(item.id)}
                          >
                            <Trash2 size={14} color="#ef4444" />
                          </TouchableOpacity>
                        </View>
                      </View>
                      <View style={styles.macroBoxRow}>
                        <View style={[styles.macroBox, styles.macroBoxGreen]}>
                          <Text style={[styles.macroBoxLabel, { color: '#34d399' }]}>PROT</Text>
                          <Text style={styles.macroBoxVal}>{Math.round(item.alimento.proteina * factor)}g</Text>
                        </View>
                        <View style={[styles.macroBox, styles.macroBoxBlue]}>
                          <Text style={[styles.macroBoxLabel, { color: '#60a5fa' }]}>CARB</Text>
                          <Text style={styles.macroBoxVal}>{Math.round(item.alimento.carboidrato * factor)}g</Text>
                        </View>
                        <View style={[styles.macroBox, styles.macroBoxYellow]}>
                          <Text style={[styles.macroBoxLabel, { color: '#fbbf24' }]}>GORD</Text>
                          <Text style={styles.macroBoxVal}>{Math.round(item.alimento.gordura * factor)}g</Text>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            {/* Adicionar Alimento */}
            <View style={[styles.card, { borderColor: '#3b82f620' }]}>
              <View style={styles.cardTitleRow}>
                <Search size={16} color="#a78bfa" />
                <Text style={styles.cardTitle}>Adicionar Alimento</Text>
              </View>

              <View style={{ position: 'relative', zIndex: 10 }}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Ex: Frango grelhado"
                  placeholderTextColor="#334155"
                  value={foodQuery}
                  onChangeText={setFoodQuery}
                  onSubmitEditing={handleFoodSearch}
                  returnKeyType="search"
                />
                {showSuggestions && suggestions.length > 0 && (
                  <View style={styles.suggestionsDropdown}>
                    {suggestions.map((s: any) => (
                      <TouchableOpacity
                        key={s.id}
                        style={styles.suggestionItem}
                        onPress={() => {
                          setFoodQuery(s.nome);
                          setFoodResult(s);
                          setShowSuggestions(false);
                        }}
                      >
                        <Text style={styles.suggestionName}>{s.nome}</Text>
                        <Text style={styles.suggestionKcal}>{s.calorias} kcal</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <TouchableOpacity
                style={[styles.searchBtn, isSearching && { opacity: 0.6 }]}
                onPress={handleFoodSearch}
                disabled={isSearching}
              >
                {isSearching
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <>
                      <Search size={15} color="#fff" />
                      <Text style={styles.searchBtnText}>Pesquisar</Text>
                    </>
                }
              </TouchableOpacity>

              {foodResult && (
                <View style={styles.foodResultCard}>
                  <Text style={styles.foodResultName}>{foodResult.nome}</Text>
                  <View style={styles.foodResultMacros}>
                    <View style={{ alignItems: 'center' }}>
                      <Text style={styles.foodResultMacroLabel}>Prot</Text>
                      <Text style={[styles.foodResultMacroVal, { color: '#34d399' }]}>{foodResult.proteina}g</Text>
                    </View>
                    <View style={{ alignItems: 'center' }}>
                      <Text style={styles.foodResultMacroLabel}>Carb</Text>
                      <Text style={[styles.foodResultMacroVal, { color: '#60a5fa' }]}>{foodResult.carboidrato}g</Text>
                    </View>
                    <View style={{ alignItems: 'center' }}>
                      <Text style={styles.foodResultMacroLabel}>Kcal</Text>
                      <Text style={[styles.foodResultMacroVal, { color: '#fb923c' }]}>{Math.round(foodResult.calorias)}</Text>
                    </View>
                  </View>
                  <Text style={styles.inputLabel}>QUANTIDADE (G)</Text>
                  <TextInput
                    style={styles.calcInput}
                    keyboardType="numeric"
                    value={String(quantity)}
                    onChangeText={v => setQuantity(Number(v) || 100)}
                  />
                  <TouchableOpacity
                    style={[styles.addFoodBtn, isAdding && { opacity: 0.6 }]}
                    onPress={handleAddFood}
                    disabled={isAdding}
                  >
                    {isAdding
                      ? <ActivityIndicator size="small" color="#fff" />
                      : <>
                          <Plus size={14} color="#fff" />
                          <Text style={styles.addFoodBtnText}>Adicionar à Dieta</Text>
                        </>
                    }
                  </TouchableOpacity>
                  {foodResult.source && (
                    <Text style={styles.foodSource}>Fonte: {foodResult.source}</Text>
                  )}
                </View>
              )}
            </View>
          </View>
        )}

        {/* ── AVALIAÇÃO FÍSICA ── */}
        {activeTab === 'evolucao' && (
          <View style={styles.tabContent}>
            {!showAvaliacaoForm ? (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                  <View>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: '#f1f5f9' }}>Protocolos &</Text>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: '#f1f5f9' }}>Medidas</Text>
                  </View>
                  <TouchableOpacity 
                    style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#3b82f6', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 }} 
                    onPress={() => setShowAvaliacaoForm(true)}
                  >
                    <Plus size={16} color="#fff" style={{ marginRight: 8 }} />
                    <View style={{ alignItems: 'center' }}>
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>Nova Avaliação</Text>
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>Profissional</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                {avaliacoes.length === 0 ? (
                  <View style={[styles.card, { alignItems: 'center', paddingVertical: 40 }]}>
                    <Text style={styles.emptyText}>Nenhuma avaliação profissional registrada.</Text>
                  </View>
                ) : (
                  avaliacoes.map((av: any) => {
                    const percGordura = av.percentual_gordura || 0;
                    const peso = av.peso || 0;
                    const massaGorda = av.massa_gorda || (peso * (percGordura / 100)).toFixed(2);
                    const massaMagra = av.massa_magra || (peso - massaGorda).toFixed(2);
                    
                    return (
                      <TouchableOpacity 
                        key={av.id} 
                        activeOpacity={0.7}
                        style={[styles.card, { padding: 0, overflow: 'hidden', marginBottom: 16 }]}
                        onPress={() => {
                          setSelectedEval(av);
                          setShowMeasuresInModal(false);
                        }}
                      >
                        {/* Card Header */}
                        <View style={{ padding: 24, borderBottomWidth: 1, borderBottomColor: '#ffffff08' }}>
                          <Text style={{ fontSize: 10, fontWeight: '800', color: '#64748b', letterSpacing: 1, marginBottom: 4 }}>DATA DA AVALIAÇÃO</Text>
                          <Text style={{ fontSize: 26, fontWeight: '900', color: '#f1f5f9', marginBottom: 12 }}>{new Date(av.data).toLocaleDateString('pt-BR')}</Text>
                          <View style={{ backgroundColor: '#3b82f615', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                            <Text style={{ fontSize: 10, fontWeight: '800', color: '#3b82f6', textTransform: 'uppercase' }}>{av.protocolo || 'Manual'}</Text>
                          </View>
                        </View>
                        
                        {/* Results Grid */}
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 24 }}>
                          <View style={{ width: '50%', marginBottom: 20 }}>
                            <Text style={{ fontSize: 9, fontWeight: '800', color: '#64748b', letterSpacing: 0.5, marginBottom: 6 }}>GORDURA CORPORAL</Text>
                            <Text style={{ fontSize: 24, fontWeight: '900', color: '#10b981' }}>{percGordura}%</Text>
                          </View>
                          <View style={{ width: '50%', marginBottom: 20 }}>
                            <Text style={{ fontSize: 9, fontWeight: '800', color: '#64748b', letterSpacing: 0.5, marginBottom: 6 }}>MASSA MAGRA</Text>
                            <Text style={{ fontSize: 22, fontWeight: '900', color: '#10b981' }}>{massaMagra} <Text style={{ fontSize: 14, fontWeight: '500' }}>kg</Text></Text>
                          </View>
                          <View style={{ width: '50%' }}>
                            <Text style={{ fontSize: 9, fontWeight: '800', color: '#64748b', letterSpacing: 0.5, marginBottom: 6 }}>MASSA GORDA</Text>
                            <Text style={{ fontSize: 22, fontWeight: '900', color: '#ef4444' }}>{massaGorda} <Text style={{ fontSize: 14, fontWeight: '500' }}>kg</Text></Text>
                          </View>
                          <View style={{ width: '50%' }}>
                            <Text style={{ fontSize: 9, fontWeight: '800', color: '#64748b', letterSpacing: 0.5, marginBottom: 6 }}>PESO TOTAL</Text>
                            <Text style={{ fontSize: 22, fontWeight: '900', color: '#f1f5f9' }}>{peso} <Text style={{ fontSize: 14, fontWeight: '500' }}>kg</Text></Text>
                          </View>
                        </View>
                        
                        {/* Details Button Hint */}
                        <View style={{ alignItems: 'center', paddingBottom: 24 }}>
                          <View style={{ backgroundColor: '#1e293b', padding: 12, borderRadius: 12 }}>
                            <ChevronRight size={20} color="#64748b" />
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })
                )}
              </>
            ) : (
              <View style={styles.card}>
                <View style={styles.formHeader}>
                  <View>
                    <Text style={styles.formTitle}>Nova Avaliação Física</Text>
                    <Text style={styles.historySub}>Preencha as medidas para cálculo automático.</Text>
                  </View>
                  <TouchableOpacity onPress={() => setShowAvaliacaoForm(false)}>
                    <X size={24} color="#94a3b8" />
                  </TouchableOpacity>
                </View>

                {/* Protocol Selector */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, backgroundColor: '#020617', padding: 12, borderRadius: 16, borderWidth: 1, borderColor: '#ffffff05' }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: '#475569' }}>PROTOCOLO:</Text>
                  <TouchableOpacity 
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#3b82f640' }}
                    onPress={() => setShowProtocolPicker(true)}
                  >
                    <Text style={{ color: '#3b82f6', fontSize: 13, fontWeight: '700' }}>{protocolo}</Text>
                    <ChevronDown size={14} color="#3b82f6" />
                  </TouchableOpacity>
                </View>

                {/* Resumo Essencial */}
                <View style={{ backgroundColor: '#1e293b50', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#3b82f620', marginBottom: 24 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <Target size={16} color="#3b82f6" />
                    <Text style={{ color: '#3b82f6', fontSize: 12, fontWeight: '900', letterSpacing: 1 }}>RESUMO ESSENCIAL</Text>
                  </View>
                  
                  <View style={{ gap: 16 }}>
                    <View>
                      <Text style={styles.gridLabel}>PESO (KG) *</Text>
                      <TextInput 
                        style={[styles.gridInput, { paddingVertical: 12, fontSize: 16, fontWeight: '700' }]}
                        placeholder="Ex: 85.5"
                        placeholderTextColor="#334155"
                        keyboardType="numeric"
                        value={medidas.peso}
                        onChangeText={v => setMedidas({...medidas, peso: v})}
                      />
                    </View>
                    <View>
                      <Text style={styles.gridLabel}>ALTURA (CM)</Text>
                      <TextInput 
                        style={[styles.gridInput, { paddingVertical: 12, fontSize: 16, fontWeight: '700' }]}
                        placeholder="Ex: 175"
                        placeholderTextColor="#334155"
                        keyboardType="numeric"
                        value={medidas.altura}
                        onChangeText={v => setMedidas({...medidas, altura: v})}
                      />
                    </View>
                    <View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <Text style={styles.gridLabel}>GORDURA (BF%)</Text>
                        <Text style={{ fontSize: 9, color: '#475569', fontWeight: '600' }}>Manual ou via dobras abaixo</Text>
                      </View>
                      <TextInput 
                        style={[styles.gridInput, { paddingVertical: 12, fontSize: 16, fontWeight: '700' }]}
                        placeholder="Ex: 15.4"
                        placeholderTextColor="#334155"
                        keyboardType="numeric"
                        value={manualBf}
                        onChangeText={setManualBf}
                      />
                    </View>
                  </View>
                </View>

                {/* Medidas de Perímetro (Collapsible) */}
                <View style={{ borderTopWidth: 1, borderTopColor: '#ffffff05', pt: 16, marginBottom: 20 }}>
                  <TouchableOpacity 
                    style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 }}
                    onPress={() => setFormShowMeasures(!formShowMeasures)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 }}>MEDIDAS DE PERÍMETRO (OPCIONAL)</Text>
                    </View>
                    <Text style={{ color: '#3b82f6', fontSize: 10, fontWeight: '900' }}>{formShowMeasures ? '− RECOLHER' : '+ EXPANDIR'}</Text>
                  </TouchableOpacity>

                  {formShowMeasures && (
                    <View style={[styles.gridInputs, { marginTop: 10 }]}>
                      {[
                        { label: 'Pescoço', key: 'pescoco' },
                        { label: 'Ombro', key: 'ombro' },
                        { label: 'Tórax', key: 'torax' },
                        { label: 'Cintura', key: 'cintura' },
                        { label: 'Abdome', key: 'abdome' },
                        { label: 'Quadril', key: 'quadril' },
                        { label: 'Braço D.', key: 'braco_dir' },
                        { label: 'Braço E.', key: 'braco_esq' },
                        { label: 'Antebr. D.', key: 'antebraco_dir' },
                        { label: 'Antebr. E.', key: 'antebraco_esq' },
                        { label: 'Coxa D.', key: 'coxa_dir' },
                        { label: 'Coxa E.', key: 'coxa_esq' },
                        { label: 'Pant. D.', key: 'panturrilha_dir' },
                        { label: 'Pant. E.', key: 'panturrilha_esq' },
                      ].map(item => (
                        <View key={item.key} style={styles.gridItem}>
                          <Text style={styles.gridLabel}>{item.label}</Text>
                          <TextInput 
                            style={styles.gridInput}
                            placeholder="0"
                            placeholderTextColor="#334155"
                            keyboardType="numeric"
                            value={medidas[item.key]}
                            onChangeText={v => setMedidas({...medidas, [item.key]: v})}
                          />
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                {/* Dobras Cutâneas (Collapsible) */}
                <View style={{ borderTopWidth: 1, borderTopColor: '#ffffff05', pt: 16, marginBottom: 20 }}>
                  <TouchableOpacity 
                    style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 }}
                    onPress={() => setFormShowDobras(!formShowDobras)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 }}>DOBRAS CUTÂNEAS (MM)</Text>
                      <Text style={{ color: '#475569', fontSize: 9, fontWeight: '600' }}>({protocolo})</Text>
                    </View>
                    <Text style={{ color: '#3b82f6', fontSize: 10, fontWeight: '900' }}>{formShowDobras ? '− RECOLHER' : '+ EXPANDIR'}</Text>
                  </TouchableOpacity>

                  {formShowDobras && (
                    <View style={[styles.gridInputs, { marginTop: 10 }]}>
                      {[
                        { label: 'Triceptal', key: 'dobra_tricipital' },
                        { label: 'Subescap.', key: 'dobra_subescapular' },
                        { label: 'Suprail.', key: 'dobra_suprailiaca' },
                        { label: 'Abdom.', key: 'dobra_abdominal' },
                        { label: 'Peitoral', key: 'dobra_peitoral' },
                        { label: 'Axilar M.', key: 'dobra_axilar_media' },
                        { label: 'Coxa', key: 'dobra_coxa' },
                      ].map(item => (
                        <View key={item.key} style={styles.gridItem}>
                          <Text style={styles.gridLabel}>{item.label}</Text>
                          <TextInput 
                            style={styles.gridInput}
                            placeholder="0"
                            placeholderTextColor="#334155"
                            keyboardType="numeric"
                            value={dobras[item.key]}
                            onChangeText={v => setDobras({...dobras, [item.key]: v})}
                          />
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                {/* Fotos Area */}
                <View style={{ borderTopWidth: 1, borderTopColor: '#ffffff05', pt: 16, marginBottom: 24 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Camera size={16} color="#94a3b8" />
                    <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 }}>FOTOS DA EVOLUÇÃO</Text>
                  </View>
                  
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                    {selectedPhotos.map((uri, idx) => (
                      <View key={idx} style={{ width: 80, height: 80, borderRadius: 16, overflow: 'hidden', backgroundColor: '#1e293b' }}>
                        <Image source={{ uri }} style={{ width: '100%', height: '100%' }} />
                        <TouchableOpacity 
                          onPress={() => setSelectedPhotos(selectedPhotos.filter((_, i) => i !== idx))}
                          style={{ position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 10, padding: 2 }}
                        >
                          <X size={12} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    ))}
                    
                    <TouchableOpacity 
                      onPress={pickImage}
                      style={{ width: 80, height: 80, backgroundColor: '#020617', borderRadius: 16, borderStyle: 'dashed', borderWidth: 1, borderColor: '#334155', justifyContent: 'center', alignItems: 'center' }}
                    >
                      <Plus size={20} color="#475569" />
                      <Text style={{ fontSize: 9, color: '#475569', fontWeight: '800', marginTop: 4 }}>ADD FOTO</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Observations & Finalize */}
                <View style={{ gap: 12 }}>
                  <Text style={styles.sectionLabel}>OBSERVAÇÕES DA AVALIAÇÃO</Text>
                  <TextInput 
                    style={[styles.calcInput, { height: 80, textAlignVertical: 'top' }]}
                    placeholder="Alguma observação..."
                    placeholderTextColor="#334155"
                    multiline
                    value={avaliacaoObs}
                    onChangeText={setAvaliacaoObs}
                  />

                  <TouchableOpacity 
                    style={[styles.saveAvaliacaoBtn, isSavingAvaliacao && { opacity: 0.7 }, { marginTop: 10 }]}
                    onPress={handleSaveAvaliacao}
                    disabled={isSavingAvaliacao}
                  >
                    <Text style={styles.saveAvaliacaoBtnText}>
                      {isSavingAvaliacao ? 'Salvando...' : 'Salvar Avaliação Completa'}
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.cancelAvaliacaoBtn}
                    onPress={() => setShowAvaliacaoForm(false)}
                  >
                    <Text style={styles.cancelAvaliacaoBtnText}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}

        {/* ── TREINO ── */}
        {activeTab === 'treino' && (
          <View style={styles.tabContent}>
            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <Dumbbell size={16} color="#3b82f6" />
                <Text style={styles.cardTitle}>Treinos Vinculados</Text>
              </View>
              {treinos.length === 0 ? (
                <Text style={styles.emptyText}>Nenhum treino vinculado.</Text>
              ) : (
                treinos.map((tv: any) => (
                  <View key={tv.id} style={styles.treinoItem}>
                    <View style={styles.treinoIcon}>
                      <Dumbbell size={16} color="#3b82f6" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.treinoName}>{tv.treino?.nome}</Text>
                      <Text style={styles.treinoSub}>
                        {tv.treino?._count?.exercicios ?? 0} exercício(s)
                      </Text>
                    </View>
                    <ChevronRight size={16} color="#334155" />
                  </View>
                ))
              )}
            </View>
          </View>
        )}

        {/* ── OBSERVAÇÕES ── */}
        {activeTab === 'observacoes' && (
          <View style={styles.tabContent}>
            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <FileText size={16} color="#3b82f6" />
                <Text style={styles.cardTitle}>Observações Internas</Text>
              </View>
              <TextInput
                style={styles.notesInput}
                multiline
                placeholder="Escreva aqui observações sobre o aluno..."
                placeholderTextColor="#334155"
                value={observacoes}
                onChangeText={setObservacoes}
                textAlignVertical="top"
              />
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveNotes}>
                <Text style={styles.saveBtnText}>Salvar Observações</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={{ height: 48 }} />
      </ScrollView>

      {/* Eval Detail Modal */}
      <Modal visible={!!selectedEval} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.evalDetailModal}>
            <View style={styles.formHeader}>
              <View>
                <Text style={styles.formTitle}>Detalhes da Avaliação</Text>
                <Text style={styles.historySub}>
                  {selectedEval && new Date(selectedEval.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedEval(null)}>
                <X size={24} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
              {selectedEval && (
                <View style={{ gap: 24, paddingBottom: 20 }}>
                  {/* Stats Grid */}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 }}>
                    {[
                      { label: 'Peso', val: `${selectedEval.peso} kg`, color: '#f1f5f9' },
                      { label: 'Gordura (BF)', val: `${selectedEval.percentual_gordura || '—'}%`, color: '#3b82f6' },
                      { label: 'M. Magra', val: `${selectedEval.massa_magra || '—'} kg`, color: '#10b981' },
                      { label: 'M. Gorda', val: `${selectedEval.massa_gorda || '—'} kg`, color: '#ef4444' },
                    ].map((s, i) => (
                      <View key={i} style={{ width: '50%', padding: 5 }}>
                        <View style={{ backgroundColor: '#1e293b', padding: 12, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#ffffff05' }}>
                          <Text style={styles.gridLabel}>{s.label}</Text>
                          <Text style={{ fontSize: 16, fontWeight: '900', color: s.color }}>{s.val}</Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  {/* Collapsible Measures */}
                  <TouchableOpacity 
                    style={styles.collapsibleHeader}
                    onPress={() => setShowMeasuresInModal(!showMeasuresInModal)}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Activity size={16} color="#3b82f6" />
                      <Text style={{ color: '#e2e8f0', fontSize: 13, fontWeight: '700' }}>MEDIDAS DETALHADAS</Text>
                    </View>
                    <ChevronDown size={18} color="#64748b" style={{ transform: [{ rotate: showMeasuresInModal ? '180deg' : '0deg' }] }} />
                  </TouchableOpacity>

                  {showMeasuresInModal && (
                    <View style={{ backgroundColor: '#020617', borderRadius: 16, padding: 16, gap: 16 }}>
                      <View>
                        <Text style={[styles.sectionLabel, { marginBottom: 10 }]}>Antropometria (cm)</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                          {['pescoco', 'ombro', 'torax', 'cintura', 'abdome', 'quadril', 'braco_dir', 'braco_esq', 'antebraco_dir', 'antebraco_esq', 'coxa_dir', 'coxa_esq', 'panturrilha_dir', 'panturrilha_esq'].map(f => (
                            selectedEval[f] && (
                              <View key={f} style={{ width: '50%', marginBottom: 8 }}>
                                <Text style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase' }}>{f.replace('_', ' ')}</Text>
                                <Text style={{ fontSize: 13, fontWeight: '700', color: '#cbd5e1' }}>{selectedEval[f]} cm</Text>
                              </View>
                            )
                          ))}
                        </View>
                      </View>

                      <View style={{ borderTopWidth: 1, borderTopColor: '#ffffff05', pt: 16 }}>
                        <Text style={[styles.sectionLabel, { marginBottom: 10, marginTop: 16 }]}>Dobras Cutâneas (mm)</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                          {['dobra_tricipital', 'dobra_subescapular', 'dobra_suprailiaca', 'dobra_abdominal', 'dobra_peitoral', 'dobra_axilar_media', 'dobra_coxa'].map(f => (
                            selectedEval[f] && (
                              <View key={f} style={{ width: '50%', marginBottom: 8 }}>
                                <Text style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase' }}>{f.replace('dobra_', '').replace('_', ' ')}</Text>
                                <Text style={{ fontSize: 13, fontWeight: '700', color: '#cbd5e1' }}>{selectedEval[f]} mm</Text>
                              </View>
                            )
                          ))}
                        </View>
                      </View>
                    </View>
                  )}

                  {/* Photos Section */}
                  {selectedEval.fotos && selectedEval.fotos.length > 0 && (
                    <View>
                      <Text style={styles.sectionLabel}>FOTOS DO ALUNO</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
                        {selectedEval.fotos.map((foto: string, idx: number) => (
                          <TouchableOpacity 
                            key={idx}
                            onPress={() => setFullScreenImage(foto)}
                            style={{ width: '31%', aspectRatio: 1, borderRadius: 12, overflow: 'hidden', backgroundColor: '#1e293b' }}
                          >
                            <Image source={{ uri: foto }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* Observations */}
                  <View>
                    <Text style={styles.sectionLabel}>OBSERVAÇÕES DO PERSONAL</Text>
                    <View style={{ backgroundColor: '#1e293b', padding: 16, borderRadius: 16, marginTop: 8 }}>
                      <Text style={{ color: '#cbd5e1', fontSize: 14, lineHeight: 20 }}>
                        {selectedEval.observacoes || "Nenhuma observação registrada."}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </ScrollView>

            <TouchableOpacity 
              style={[styles.saveAvaliacaoBtn, { marginTop: 20 }]}
              onPress={() => setSelectedEval(null)}
            >
              <Text style={styles.saveAvaliacaoBtnText}>Fechar Detalhes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Full Screen Image Modal */}
      <Modal visible={!!fullScreenImage} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center' }}>
          <TouchableOpacity 
            style={{ position: 'absolute', top: 50, right: 20, zIndex: 10, padding: 10 }}
            onPress={() => setFullScreenImage(null)}
          >
            <X size={30} color="#fff" />
          </TouchableOpacity>
          {fullScreenImage && (
            <Image 
              source={{ uri: fullScreenImage }} 
              style={{ width: '100%', height: '80%' }} 
              resizeMode="contain" 
            />
          )}
        </View>
      </Modal>

      {/* Protocol Picker Modal */}
      <Modal visible={showProtocolPicker} transparent animationType="fade">
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowProtocolPicker(false)}
        >
          <View style={{ backgroundColor: '#0f172a', width: '80%', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#1e293b' }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '900', marginBottom: 20, textAlign: 'center' }}>Escolha o Protocolo</Text>
            {['Pollock 7', 'Pollock 3', 'Guedes'].map((p) => (
              <TouchableOpacity 
                key={p} 
                style={{ paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#ffffff05', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                onPress={() => {
                  setProtocolo(p);
                  setShowProtocolPicker(false);
                }}
              >
                <Text style={{ color: protocolo === p ? '#3b82f6' : '#cbd5e1', fontSize: 14, fontWeight: protocolo === p ? '800' : '500' }}>{p}</Text>
                {protocolo === p && <Plus size={16} color="#3b82f6" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity 
              style={{ marginTop: 20, paddingVertical: 12, alignItems: 'center' }}
              onPress={() => setShowProtocolPicker(false)}
            >
              <Text style={{ color: '#64748b', fontSize: 14, fontWeight: '700' }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Activity Picker Modal */}
      <Modal visible={showActivityPicker} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowActivityPicker(false)}
        >
          <View style={styles.activityModal}>
            <Text style={styles.activityModalTitle}>Nível de Atividade</Text>
            {ACTIVITY_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.activityOption,
                  calcData.activity === opt.value && styles.activityOptionActive
                ]}
                onPress={() => { setCalcData(p => ({ ...p, activity: opt.value })); setShowActivityPicker(false); }}
              >
                <Text style={[
                  styles.activityOptionText,
                  calcData.activity === opt.value && { color: '#3b82f6', fontWeight: '700' }
                ]}>
                  {opt.label}
                </Text>
                {calcData.activity === opt.value && (
                  <View style={styles.activityOptionDot} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  loadingContainer: { flex: 1, backgroundColor: '#020617', justifyContent: 'center', alignItems: 'center' },

  breadcrumb: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: '#ffffff08',
  },
  backBtn: { width: 34, height: 34, borderRadius: 9, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#1e293b' },
  breadcrumbText: { fontSize: 13, color: '#475569' },
  breadcrumbSep: { fontSize: 13, color: '#1e293b' },
  breadcrumbCurrent: { fontSize: 13, color: '#e2e8f0', fontWeight: '600' },

  profileCard: {
    margin: 16, backgroundColor: '#0f172a', borderRadius: 24, padding: 24,
    alignItems: 'center', borderWidth: 1, borderColor: '#1e293b', gap: 6,
  },
  avatar: { width: 96, height: 96, borderRadius: 20, borderWidth: 2, borderColor: '#3b82f630', marginBottom: 8, backgroundColor: '#1e293b' },
  alunoName: { fontSize: 24, fontWeight: '800', color: '#f1f5f9' },
  alunoEmail: { fontSize: 14, color: '#475569' },
  objBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#3b82f615', borderWidth: 1, borderColor: '#3b82f625', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, marginTop: 4 },
  objText: { color: '#3b82f6', fontSize: 12, fontWeight: '700' },

  statsRow: { flexDirection: 'row', width: '100%', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#ffffff08' },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statDivider: { width: 1, backgroundColor: '#ffffff08' },
  statLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statLabel: { fontSize: 10, color: '#475569', fontWeight: '700', letterSpacing: 0.5 },
  statValue: { fontSize: 20, fontWeight: '800', color: '#f1f5f9' },
  statUnit: { fontSize: 12, color: '#475569', fontWeight: '400' },

  tabsWrapper: { backgroundColor: '#020617', paddingVertical: 8, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#ffffff08' },
  tabsScroll: { gap: 4, paddingHorizontal: 4 },
  tabBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  tabBtnActive: { backgroundColor: '#3b82f6' },
  tabLabel: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  tabLabelActive: { color: '#fff' },

  tabContent: { paddingHorizontal: 16, paddingTop: 16, gap: 14 },

  card: { backgroundColor: '#0f172a', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#1e293b', marginBottom: 2 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#e2e8f0' },
  emptyText: { fontSize: 13, color: '#475569' },
  linkText: { fontSize: 13, color: '#3b82f6', marginTop: 14 },

  // Macros (overview)
  macroList: { gap: 12, marginBottom: 4 },
  macroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  macroLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  macroLabel: { fontSize: 14, color: '#94a3b8' },
  macroVal: { fontSize: 16, fontWeight: '700' },
  macroUnit: { fontSize: 12, color: '#475569', fontWeight: '400' },

  // History
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#ffffff08' },
  historyRowFull: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#ffffff08', gap: 8 },
  historyDate: { fontSize: 13, color: '#475569', flex: 1 },
  historyVal: { fontSize: 14, fontWeight: '700', color: '#e2e8f0' },
  historyBf: { fontSize: 12, color: '#10b981', fontWeight: '600' },
  historyMetrics: { flexDirection: 'row', gap: 8 },
  historyChip: { fontSize: 13, fontWeight: '600', color: '#e2e8f0' },

  dataRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#ffffff08' },
  dataLabel: { fontSize: 13, color: '#475569' },
  dataVal: { fontSize: 14, fontWeight: '500', color: '#cbd5e1', maxWidth: '55%', textAlign: 'right' },

  // Metas card
  saveMetasBtn: { backgroundColor: '#3b82f6', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  saveMetasBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  sectionLabel: { fontSize: 10, fontWeight: '800', color: '#475569', letterSpacing: 1.5, marginBottom: 12 },
  inputRow: { flexDirection: 'row', marginBottom: 4 },
  inputLabel: { fontSize: 10, color: '#475569', fontWeight: '700', letterSpacing: 0.8, marginBottom: 6 },
  calcInput: { backgroundColor: '#020617', borderWidth: 1, borderColor: '#1e293b', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: '#f1f5f9', fontSize: 14 },
  pickerBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#020617', borderWidth: 1, borderColor: '#1e293b', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 12 },
  pickerBtnText: { color: '#e2e8f0', fontSize: 13, flex: 1, marginRight: 8 },
  calcBtn: { backgroundColor: '#1e293b', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginBottom: 4 },
  calcBtnText: { color: '#94a3b8', fontWeight: '700', fontSize: 13 },
  tdeeResult: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#3b82f608', borderWidth: 1, borderColor: '#3b82f615', borderRadius: 14, padding: 14, marginTop: 10 },
  tdeeLabel: { fontSize: 9, color: '#475569', fontWeight: '800', letterSpacing: 0.8, marginBottom: 2 },
  tdeeVal: { fontSize: 22, fontWeight: '900', color: '#3b82f6' },
  bmrVal: { fontSize: 16, fontWeight: '700', color: '#e2e8f0' },
  tdeeUnit: { fontSize: 11, fontWeight: '400', color: '#64748b' },

  caloriesRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  caloriesVal: { fontSize: 11, fontWeight: '700', color: '#3b82f6' },
  caloriesStepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  stepBtn: { width: 40, height: 40, backgroundColor: '#1e293b', borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  stepBtnText: { color: '#3b82f6', fontSize: 20, fontWeight: 'bold' },
  caloriesInput: { width: 140, backgroundColor: '#020617', borderWidth: 1, borderColor: '#3b82f630', borderRadius: 16, paddingVertical: 10, marginHorizontal: 12, color: '#3b82f6', fontSize: 24, fontWeight: '900', textAlign: 'center' },
  macroGoalsRow: { flexDirection: 'row', marginHorizontal: -4 },

  // Physical Evaluation Form Styles
  newAvaliacaoBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#3b82f6', paddingVertical: 14, borderRadius: 16, marginBottom: 16, shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  newAvaliacaoBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  historySub: { fontSize: 11, color: '#475569', marginTop: 2 },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#ffffff08' },
  formTitle: { fontSize: 18, fontWeight: '800', color: '#f1f5f9' },
  protocolRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  protocolBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#1e293b', alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  protocolBtnActive: { backgroundColor: '#3b82f615', borderColor: '#3b82f6' },
  protocolBtnText: { color: '#94a3b8', fontSize: 12, fontWeight: '700' },
  protocolBtnTextActive: { color: '#3b82f6' },
  gridInputs: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  gridItem: { width: '50%', paddingHorizontal: 5, marginBottom: 12 },
  gridLabel: { fontSize: 9, fontWeight: '800', color: '#475569', letterSpacing: 0.5, marginBottom: 4, textTransform: 'uppercase' },
  gridInput: { backgroundColor: '#020617', borderWidth: 1, borderColor: '#1e293b', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, color: '#f1f5f9', fontSize: 14 },
  saveAvaliacaoBtn: { backgroundColor: '#3b82f6', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  saveAvaliacaoBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  cancelAvaliacaoBtn: { paddingVertical: 12, alignItems: 'center' },
  cancelAvaliacaoBtnText: { color: '#64748b', fontSize: 14, fontWeight: '600' },

  evalDetailModal: { backgroundColor: '#0f172a', width: '92%', maxHeight: '85%', borderRadius: 32, padding: 24, borderWidth: 1, borderColor: '#1e293b' },
  collapsibleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1e293b', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#ffffff05' },

  // Food list
  foodListHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  foodKcalBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  foodKcalText: { fontSize: 12, color: '#475569' },

  foodCard: { backgroundColor: '#020617', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#1e293b' },
  foodCardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  foodName: { fontSize: 14, fontWeight: '700', color: '#f1f5f9', marginBottom: 2 },
  foodSub: { fontSize: 12, color: '#475569' },
  foodActions: { flexDirection: 'row', gap: 6, marginLeft: 8 },
  foodActionBtn: { padding: 8, backgroundColor: '#0f172a', borderRadius: 8, borderWidth: 1, borderColor: '#1e293b' },
  foodActionBtnRed: { borderColor: '#ef444420' },

  macroBoxRow: { flexDirection: 'row', gap: 8 },
  macroBox: { flex: 1, borderRadius: 10, padding: 8, alignItems: 'center', borderWidth: 1 },
  macroBoxGreen: { backgroundColor: '#34d39908', borderColor: '#34d39915' },
  macroBoxBlue:  { backgroundColor: '#60a5fa08', borderColor: '#60a5fa15' },
  macroBoxYellow: { backgroundColor: '#fbbf2408', borderColor: '#fbbf2415' },
  macroBoxLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5, marginBottom: 2 },
  macroBoxVal: { fontSize: 14, fontWeight: '700', color: '#e2e8f0' },

  // Inline edit
  inlineEditRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  inlineEditInput: { backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#3b82f640', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, color: '#f1f5f9', fontSize: 13, width: 70 },
  inlineEditUnit: { fontSize: 12, color: '#475569' },
  inlineSaveBtn: { backgroundColor: '#3b82f6', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  inlineSaveBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Food search
  searchInput: { backgroundColor: '#020617', borderWidth: 1, borderColor: '#1e293b', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: '#f1f5f9', fontSize: 14, marginBottom: 10 },
  suggestionsDropdown: { position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#1e293b', borderRadius: 12, overflow: 'hidden', zIndex: 100, elevation: 10 },
  suggestionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#ffffff05' },
  suggestionName: { fontSize: 13, color: '#e2e8f0', fontWeight: '500' },
  suggestionKcal: { fontSize: 11, color: '#475569' },

  searchBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#3b82f6', borderRadius: 10, paddingVertical: 13, marginBottom: 4 },
  searchBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  foodResultCard: { marginTop: 12, backgroundColor: '#020617', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#ffffff10', gap: 10 },
  foodResultName: { fontSize: 13, fontWeight: '800', color: '#f1f5f9', textTransform: 'uppercase' },
  foodResultMacros: { flexDirection: 'row', justifyContent: 'space-around' },
  foodResultMacroLabel: { fontSize: 10, color: '#475569', marginBottom: 2, textAlign: 'center' },
  foodResultMacroVal: { fontSize: 13, fontWeight: '700' },
  addFoodBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#7c3aed', borderRadius: 10, paddingVertical: 11, marginTop: 4 },
  addFoodBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  foodSource: { fontSize: 10, color: '#334155', textAlign: 'center', fontStyle: 'italic' },

  // Treino
  treinoItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#ffffff08' },
  treinoIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#3b82f615', justifyContent: 'center', alignItems: 'center' },
  treinoName: { fontSize: 15, fontWeight: '700', color: '#f1f5f9' },
  treinoSub: { fontSize: 12, color: '#475569', marginTop: 2 },

  // Notes
  notesInput: { backgroundColor: '#020617', borderRadius: 14, padding: 14, color: '#f1f5f9', fontSize: 14, minHeight: 160, borderWidth: 1, borderColor: '#1e293b', marginTop: 4 },
  saveBtn: { backgroundColor: '#3b82f6', padding: 15, borderRadius: 14, alignItems: 'center', marginTop: 14 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  // Goals grid (kept for compatibility)
  goalsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  goalBox: { flex: 1, alignItems: 'center', gap: 4 },
  goalVal: { fontSize: 20, fontWeight: '800' },
  goalLabel: { fontSize: 10, color: '#475569', fontWeight: '700', letterSpacing: 0.5 },

  // Activity modal
  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'center', alignItems: 'center', padding: 24 },
  activityModal: { backgroundColor: '#0f172a', borderRadius: 20, padding: 20, width: '100%', borderWidth: 1, borderColor: '#1e293b' },
  activityModalTitle: { fontSize: 15, fontWeight: '700', color: '#e2e8f0', marginBottom: 14 },
  activityOption: { paddingVertical: 14, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: '#ffffff08', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  activityOptionActive: { },
  activityOptionText: { fontSize: 13, color: '#94a3b8', flex: 1 },
  activityOptionDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3b82f6' },
});

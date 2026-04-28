import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, Platform, Dimensions, TextInput, Alert, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  ArrowLeft, Apple, TrendingUp, Dumbbell, Flame, 
  Plus, Target, Scale, Activity, FileText, 
  Trash2, Edit3, ChevronRight, CheckCircle2, X 
} from 'lucide-react-native';
import { API_URL } from '../config/api';

const { width } = Dimensions.get('window');

type Tab = 'geral' | 'dieta' | 'evolucao' | 'treino' | 'notas';

export default function AlunoDetailScreen({ route, navigation }: any) {
  const { alunoId } = route.params;
  const [aluno, setAluno] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('geral');
  const [observacoes, setObservacoes] = useState('');
  
  // Dieta state
  const [nutriGoal, setNutriGoal] = useState<any>(null);
  const [foodQuery, setFoodQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);

  useEffect(() => {
    fetchAluno();
    fetchNutriGoal();
  }, [alunoId]);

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
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNutriGoal = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/nutricao/aluno/${alunoId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setNutriGoal(await res.json());
    } catch (err) { console.error(err); }
  };

  const handleSaveNotes = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/alunos/${alunoId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ observacoes })
      });
      if (res.ok) Alert.alert('Sucesso', 'Observações salvas!');
    } catch (err) { Alert.alert('Erro', 'Falha ao salvar notas.'); }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  const avatarUrl = aluno?.user?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${aluno?.user?.name}&backgroundColor=1e3a5f`;
  const dieta = aluno?.dietas?.[0];
  const alimentos = dieta?.alimentos || [];
  const evolucoes = aluno?.evolucoes || [];
  
  const totalKcal = alimentos.reduce((s: number, a: any) => s + ((a.alimento.calorias * a.quantidade) / 100), 0);
  const totalProt = alimentos.reduce((s: number, a: any) => s + ((a.alimento.proteina * a.quantidade) / 100), 0);
  const totalCarb = alimentos.reduce((s: number, a: any) => s + ((a.alimento.carboidrato * a.quantidade) / 100), 0);

  return (
    <View style={styles.container}>
      {/* Header Profile */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.profileRow}>
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={styles.alunoName}>{aluno?.user?.name}</Text>
            <Text style={styles.alunoEmail}>{aluno?.user?.email}</Text>
            <View style={styles.objBadge}>
              <Target size={12} color="#3b82f6" />
              <Text style={styles.objText}>{aluno?.objetivo || 'Sem objetivo'}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Tabs Menu */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {[
            { key: 'geral', label: 'Geral', icon: LayoutDashboardIcon },
            { key: 'dieta', label: 'Dieta', icon: Apple },
            { key: 'evolucao', label: 'Avaliações', icon: TrendingUp },
            { key: 'treino', label: 'Treinos', icon: Dumbbell },
            { key: 'notas', label: 'Notas', icon: FileText },
          ].map((t) => (
            <TouchableOpacity 
              key={t.key} 
              onPress={() => setActiveTab(t.key as Tab)}
              style={[styles.tabButton, activeTab === t.key && styles.tabActive]}
            >
              <t.icon size={16} color={activeTab === t.key ? '#fff' : '#64748b'} />
              <Text style={[styles.tabLabel, activeTab === t.key && styles.tabLabelActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'geral' && (
          <View style={styles.tabContent}>
            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.miniStat}>
                <Scale size={14} color="#60a5fa" />
                <Text style={styles.miniStatVal}>{aluno?.peso_atual}kg</Text>
                <Text style={styles.miniStatLab}>Peso</Text>
              </View>
              <View style={styles.miniStat}>
                <Activity size={14} color="#f59e0b" />
                <Text style={styles.miniStatVal}>{aluno?.bf_atual}%</Text>
                <Text style={styles.miniStatLab}>BF</Text>
              </View>
              <View style={styles.miniStat}>
                <Flame size={14} color="#f87171" />
                <Text style={styles.miniStatVal}>{Math.round(totalKcal)}</Text>
                <Text style={styles.miniStatLab}>Kcal</Text>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Últimas Avaliações</Text>
              {evolucoes.slice(-3).reverse().map((e: any) => (
                <View key={e.id} style={styles.historyItem}>
                  <Text style={styles.historyDate}>{new Date(e.data).toLocaleDateString('pt-BR')}</Text>
                  <Text style={styles.historyVal}>{e.peso}kg</Text>
                  <ChevronRight size={16} color="#334155" />
                </View>
              ))}
              {evolucoes.length === 0 && <Text style={styles.emptyText}>Nenhuma avaliação registrada.</Text>}
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Treinos Ativos</Text>
              {aluno?.treinos?.map((t: any) => (
                <View key={t.id} style={styles.treinoMiniItem}>
                  <Dumbbell size={16} color="#3b82f6" />
                  <Text style={styles.treinoMiniName}>{t.nome}</Text>
                </View>
              ))}
              {aluno?.treinos?.length === 0 && <Text style={styles.emptyText}>Nenhum treino vinculado.</Text>}
            </View>
          </View>
        )}

        {activeTab === 'dieta' && (
          <View style={styles.tabContent}>
             <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Metas Nutricionais</Text>
                <View style={styles.macroRow}>
                   <View style={styles.macroCol}><Text style={styles.macroVal}>{nutriGoal?.target_calories || 0}</Text><Text style={styles.macroLab}>KCAL</Text></View>
                   <View style={styles.macroCol}><Text style={[styles.macroVal, {color: '#10b981'}]}>{nutriGoal?.target_protein || 0}g</Text><Text style={styles.macroLab}>PROT</Text></View>
                   <View style={styles.macroCol}><Text style={[styles.macroVal, {color: '#3b82f6'}]}>{nutriGoal?.target_carbs || 0}g</Text><Text style={styles.macroLab}>CARB</Text></View>
                </View>
             </View>

             <Text style={styles.sectionTitle}>Alimentos na Dieta</Text>
             {alimentos.map((item: any) => (
               <View key={item.id} style={styles.foodItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.foodName}>{item.alimento.nome}</Text>
                    <Text style={styles.foodDetails}>{item.quantidade}g • {Math.round((item.alimento.calorias * item.quantidade) / 100)} kcal</Text>
                  </View>
                  <TouchableOpacity style={styles.removeBtn}>
                    <Trash2 size={16} color="#ef4444" />
                  </TouchableOpacity>
               </View>
             ))}
             <TouchableOpacity style={styles.addItemBtn}>
                <Plus size={16} color="#fff" />
                <Text style={styles.addItemText}>Adicionar Alimento</Text>
             </TouchableOpacity>
          </View>
        )}

        {activeTab === 'notas' && (
          <View style={styles.tabContent}>
            <View style={styles.notesCard}>
              <Text style={styles.sectionTitle}>Observações Internas</Text>
              <TextInput
                style={styles.notesInput}
                multiline
                numberOfLines={10}
                placeholder="Escreva aqui observações sobre o aluno..."
                placeholderTextColor="#64748b"
                value={observacoes}
                onChangeText={setObservacoes}
              />
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveNotes}>
                <Text style={styles.saveBtnText}>Salvar Notas</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

// Icons for Tabs (Small helper)
function LayoutDashboardIcon({ size, color }: any) { return <View style={{ width: size, height: size, borderWidth: 1.5, borderColor: color, borderRadius: 3 }} /> }

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  loadingContainer: { flex: 1, backgroundColor: '#020617', justifyContent: 'center' },
  header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 60 : 40, backgroundColor: '#0f172a' },
  backButton: { marginBottom: 20, width: 40, height: 40, justifyContent: 'center' },
  profileRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 80, height: 80, borderRadius: 24, borderWidth: 2, borderColor: '#3b82f640' },
  alunoName: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  alunoEmail: { color: '#64748b', fontSize: 14, marginTop: 2 },
  objBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#3b82f615', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 8 },
  objText: { color: '#3b82f6', fontSize: 11, fontWeight: 'bold' },

  tabsContainer: { backgroundColor: '#0f172a', borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  tabsScroll: { paddingHorizontal: 16, paddingBottom: 12 },
  tabButton: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, marginRight: 8 },
  tabActive: { backgroundColor: '#3b82f6' },
  tabLabel: { color: '#64748b', fontSize: 13, fontWeight: 'bold' },
  tabLabelActive: { color: '#fff' },

  content: { flex: 1 },
  tabContent: { padding: 24 },
  
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  miniStat: { flex: 1, backgroundColor: '#0f172a', padding: 16, borderRadius: 20, borderWidth: 1, borderColor: '#1e293b', alignItems: 'center' },
  miniStatVal: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginTop: 8 },
  miniStatLab: { color: '#64748b', fontSize: 10, fontWeight: 'bold', marginTop: 2 },

  sectionCard: { backgroundColor: '#0f172a', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#1e293b', marginBottom: 20 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  
  historyItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  historyDate: { color: '#64748b', fontSize: 13 },
  historyVal: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  emptyText: { color: '#475569', fontSize: 13, textAlign: 'center', marginTop: 8 },

  treinoMiniItem: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12, backgroundColor: '#1e293b', padding: 12, borderRadius: 12 },
  treinoMiniName: { color: '#fff', fontSize: 14, fontWeight: 'medium' },

  macroRow: { flexDirection: 'row', justifyContent: 'space-between' },
  macroCol: { alignItems: 'center', flex: 1 },
  macroVal: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  macroLab: { color: '#64748b', fontSize: 10, fontWeight: 'bold', marginTop: 4 },

  foodItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#1e293b' },
  foodName: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  foodDetails: { color: '#64748b', fontSize: 12, marginTop: 2 },
  removeBtn: { padding: 8 },
  addItemBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#3b82f620', padding: 16, borderRadius: 16, borderStyle: 'dashed', borderWidth: 1, borderColor: '#3b82f6' },
  addItemText: { color: '#3b82f6', fontWeight: 'bold' },

  notesCard: { backgroundColor: '#0f172a', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#1e293b' },
  notesInput: { backgroundColor: '#020617', borderRadius: 16, padding: 16, color: '#fff', fontSize: 15, textAlignVertical: 'top', marginTop: 8, borderWidth: 1, borderColor: '#1e293b', minHeight: 150 },
  saveBtn: { backgroundColor: '#3b82f6', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 16 },
  saveBtnText: { color: '#fff', fontWeight: 'bold' }
});

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, Platform, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Users, Dumbbell, TrendingUp, DollarSign, ChevronRight, UserPlus, Search, Activity, LayoutDashboard } from 'lucide-react-native';
import { API_URL } from '../config/api';

const { width } = Dimensions.get('window');

export default function PersonalDashboardScreen({ navigation }: any) {
  const [stats, setStats] = useState({ alunos: 0, treinosAtivos: 0, taxaConclusao: 94, receita: 0 });
  const [alunos, setAlunos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr || '{}');
      const personalId = user.personal?.id;

      const [resAlunos, resTreinos] = await Promise.all([
        fetch(`${API_URL}/alunos?personal_id=${personalId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_URL}/treinos`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (resAlunos.ok && resTreinos.ok) {
        const alunosData = await resAlunos.json();
        const treinosData = await resTreinos.json();
        setAlunos(alunosData);
        setStats({
          alunos: alunosData.length,
          treinosAtivos: treinosData.length,
          taxaConclusao: 94,
          receita: alunosData.length * 150
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>Visão Geral do Negócio</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddAluno')}>
          <UserPlus size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {[
            { label: 'Alunos Ativos', value: stats.alunos.toString(), icon: Users, color: '#60a5fa', bg: '#3b82f610' },
            { label: 'Treinos Ativos', value: stats.treinosAtivos.toString(), icon: Dumbbell, color: '#10b981', bg: '#10b98110' },
            { label: 'Conclusão', value: `${stats.taxaConclusao}%`, icon: TrendingUp, color: '#a78bfa', bg: '#a78bfa10' },
            { label: 'Receita Est.', value: `R$ ${stats.receita}`, icon: DollarSign, color: '#fbbf24', bg: '#fbbf2410' },
          ].map((s, i) => (
            <View key={i} style={styles.statCard}>
              <View style={[styles.iconBox, { backgroundColor: s.bg }]}>
                <s.icon size={18} color={s.color} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Engagement Section */}
        <View style={styles.sectionCard}>
           <View style={styles.sectionHeader}>
             <Activity size={18} color="#3b82f6" />
             <Text style={styles.sectionTitle}>Engajamento Semanal</Text>
           </View>
           <View style={styles.chartContainer}>
              {[20, 50, 45, 80, 65, 85, 40].map((h, i) => (
                <View key={i} style={styles.chartBarWrapper}>
                   <View style={[styles.chartBar, { height: `${h}%` }]} />
                   <Text style={styles.chartLabel}>{'STQQSSD'[i]}</Text>
                </View>
              ))}
           </View>
        </View>

        {/* Alunos List Section */}
        <View style={styles.alunosHeader}>
          <Text style={styles.sectionTitle}>Gerenciar Alunos</Text>
          <TouchableOpacity style={styles.searchButton}>
            <Search size={18} color="#64748b" />
          </TouchableOpacity>
        </View>

        {alunos.map((item) => (
          <TouchableOpacity 
            key={item.id} 
            style={styles.alunoCard} 
            activeOpacity={0.7}
            onPress={() => navigation.navigate('AlunoDetail', { alunoId: item.id })}
          >
            <View style={styles.alunoAvatar}>
              <Text style={styles.alunoInitial}>{item.user.name.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 16 }}>
              <Text style={styles.alunoName}>{item.user.name}</Text>
              <Text style={styles.alunoSub}>Plano: {item.objetivo || 'Hipertrofia'}</Text>
            </View>
            <View style={styles.alunoStatus}>
               <View style={styles.statusDot} />
               <Text style={styles.statusText}>Ativo</Text>
            </View>
            <ChevronRight size={18} color="#334155" />
          </TouchableOpacity>
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  loadingContainer: { flex: 1, backgroundColor: '#020617', justifyContent: 'center' },
  header: { paddingHorizontal: 24, paddingTop: Platform.OS === 'ios' ? 60 : 40, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 32, fontWeight: '900', color: '#fff' },
  subtitle: { fontSize: 14, color: '#3b82f6', fontWeight: 'bold', marginTop: 2 },
  addButton: { width: 48, height: 48, backgroundColor: '#3b82f6', borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  statCard: { width: (width - 60) / 2, backgroundColor: '#0f172a', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#1e293b' },
  iconBox: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  statValue: { color: '#fff', fontSize: 20, fontWeight: '900' },
  statLabel: { color: '#64748b', fontSize: 11, fontWeight: 'bold', marginTop: 4 },

  sectionCard: { backgroundColor: '#0f172a', borderRadius: 32, padding: 24, borderWidth: 1, borderColor: '#1e293b', marginBottom: 32 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  
  chartContainer: { height: 120, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  chartBarWrapper: { alignItems: 'center', flex: 1 },
  chartBar: { width: 10, backgroundColor: '#3b82f6', borderRadius: 5 },
  chartLabel: { color: '#475569', fontSize: 10, marginTop: 8, fontWeight: 'bold' },

  alunosHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  searchButton: { width: 40, height: 40, backgroundColor: '#1e293b', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  
  alunoCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#0f172a', 
    padding: 16, 
    borderRadius: 24, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: '#1e293b' 
  },
  alunoAvatar: { width: 48, height: 48, backgroundColor: '#3b82f620', borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  alunoInitial: { color: '#3b82f6', fontSize: 20, fontWeight: 'black' },
  alunoName: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  alunoSub: { color: '#64748b', fontSize: 12, marginTop: 2 },
  alunoStatus: { flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 12, backgroundColor: '#10b98110', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusDot: { width: 6, height: 6, backgroundColor: '#10b981', borderRadius: 3 },
  statusText: { color: '#10b981', fontSize: 10, fontWeight: 'bold' }
});


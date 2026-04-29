import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Platform, Dimensions, Animated
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Users, Dumbbell, TrendingUp, DollarSign, ChevronRight,
  UserPlus, Activity, Menu, X, LogOut, LayoutDashboard, CreditCard
} from 'lucide-react-native';
import { API_URL } from '../config/api';
import GradientText from '../components/GradientText';

const { width, height } = Dimensions.get('window');

export default function PersonalDashboardScreen({ navigation }: any) {
  const [stats, setStats] = useState({ alunos: 0, treinosAtivos: 0, taxaConclusao: 0, receita: 0 });
  const [alunos, setAlunos] = useState<any[]>([]);
  const [weeklyEngagement, setWeeklyEngagement] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr || '{}');
      setUserName(user.name || '');
      const personalId = user.personal?.id;

      const [resAlunos, resTreinos, resEngagement] = await Promise.all([
        fetch(`${API_URL}/alunos?personal_id=${personalId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_URL}/treinos`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_URL}/alunos/engagement/weekly?personal_id=${personalId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
      ]);

      if (resAlunos.ok && resTreinos.ok) {
        const alunosData = await resAlunos.json();
        const treinosData = await resTreinos.json();
        setAlunos(alunosData);

        const alunosAtivos = alunosData.filter((a: any) => a.user?.status === 'ativo').length;
        const treinosVinculados = alunosData.reduce(
          (acc: number, a: any) => acc + (a.treinos_vinculados?.length || 0), 0
        );
        const taxaConclusao = alunosData.length > 0
          ? Math.round((alunosAtivos / alunosData.length) * 100)
          : 0;

        setStats({
          alunos: alunosAtivos,
          treinosAtivos: treinosVinculados,
          taxaConclusao,
          receita: alunosData.length * 150
        });
      }

      if (resEngagement.ok) {
        const engData = await resEngagement.json();
        setWeeklyEngagement(engData.days);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.multiRemove(['token', 'user']);
    navigation.replace('Login');
  };

  const statCards = [
    { label: 'Alunos Ativos', value: stats.alunos.toString(), icon: Users, color: '#60a5fa', bg: '#3b82f615' },
    { label: 'Treinos Atribuídos', value: stats.treinosAtivos.toString(), icon: Dumbbell, color: '#10b981', bg: '#10b98115' },
    { label: 'Taxa de Conclusão', value: `${stats.taxaConclusao}%`, icon: TrendingUp, color: '#a78bfa', bg: '#a78bfa15' },
    { label: 'Receita Est. (Estimativa)', value: `R$ ${stats.receita}`, icon: DollarSign, color: '#fbbf24', bg: '#fbbf2415' },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.logo}>
          <LinearGradient colors={['#3b82f6', '#10b981']} style={styles.logoIcon} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <Dumbbell size={16} color="#fff" />
          </LinearGradient>
          <Text style={styles.logoFit}>Fit</Text>
          <GradientText fontSize={20} width={44}>Pro</GradientText>
        </View>
        <TouchableOpacity onPress={() => setMenuOpen(!menuOpen)} style={styles.menuButton}>
          {menuOpen ? <X size={24} color="#cbd5e1" /> : <Menu size={24} color="#cbd5e1" />}
        </TouchableOpacity>
      </View>

      {/* Full-screen Menu Overlay */}
      {menuOpen && (
        <View style={styles.menuOverlay}>
          {/* Menu Header */}
          <View style={styles.menuHeader}>
            <View style={styles.logo}>
              <LinearGradient colors={['#3b82f6', '#10b981']} style={styles.logoIcon} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <Dumbbell size={16} color="#fff" />
              </LinearGradient>
              <Text style={styles.logoFit}>Fit</Text>
              <GradientText fontSize={20} width={44}>Pro</GradientText>
            </View>
            <TouchableOpacity onPress={() => setMenuOpen(false)} style={styles.menuButton}>
              <X size={24} color="#cbd5e1" />
            </TouchableOpacity>
          </View>

          {/* Nav Items */}
          <View style={styles.menuNav}>
            {/* Dashboard - active */}
            <TouchableOpacity style={[styles.menuNavItem, styles.menuNavItemActive]} onPress={() => setMenuOpen(false)}>
              <LayoutDashboard size={20} color="#3b82f6" />
              <Text style={[styles.menuNavText, styles.menuNavTextActive]}>Dashboard</Text>
              <ChevronRight size={14} color="#3b82f680" style={{ marginLeft: 'auto' as any }} />
            </TouchableOpacity>

            {/* Planos */}
            <TouchableOpacity
              style={styles.menuNavItem}
              onPress={() => { setMenuOpen(false); navigation.navigate('Planos'); }}
            >
              <CreditCard size={20} color="#64748b" />
              <Text style={styles.menuNavText}>Planos</Text>
            </TouchableOpacity>

            {/* Meus Alunos */}
            <TouchableOpacity
              style={styles.menuNavItem}
              onPress={() => { setMenuOpen(false); navigation.navigate('Alunos'); }}
            >
              <Users size={20} color="#64748b" />
              <Text style={styles.menuNavText}>Meus Alunos</Text>
              {stats.alunos > 0 && (
                <View style={styles.menuBadge}>
                  <Text style={styles.menuBadgeText}>{stats.alunos}</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Treinos */}
            <TouchableOpacity
              style={styles.menuNavItem}
              onPress={() => { setMenuOpen(false); navigation.navigate('MainTabs', { screen: 'Treinos' }); }}
            >
              <Dumbbell size={20} color="#64748b" />
              <Text style={styles.menuNavText}>Treinos</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.menuFooter}>
            <View style={styles.menuUserRow}>
              <View style={styles.menuAvatar}>
                <Text style={styles.menuAvatarText}>{userName.charAt(0).toUpperCase()}</Text>
              </View>
              <TouchableOpacity onPress={handleLogout}>
                <Text style={styles.menuSair}>Sair</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Title */}
        <View style={styles.titleSection}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Dashboard </Text>
            <GradientText fontSize={28} width={100}>Geral</GradientText>
          </View>
          <Text style={styles.subtitle}>Acompanhe as métricas REAIS do seu negócio.</Text>
        </View>

        {/* Stat Cards - full width vertical stack */}
        {statCards.map((s, i) => (
          <View key={i} style={styles.statCard}>
            <View style={styles.statInfo}>
              <Text style={styles.statLabel}>{s.label}</Text>
              <Text style={styles.statValue}>{s.value}</Text>
            </View>
            <View style={[styles.statIconBox, { backgroundColor: s.bg }]}>
              <s.icon size={24} color={s.color} />
            </View>
          </View>
        ))}

        {/* Engajamento */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Activity size={18} color="#3b82f6" />
            <Text style={styles.sectionTitle}>Engajamento da Semana</Text>
          </View>
          <View style={styles.chartContainer}>
            {weeklyEngagement.map((count, i) => {
              const maxVal = Math.max(...weeklyEngagement, 1);
              const heightPct = Math.max((count / maxVal) * 100, count > 0 ? 8 : 0);
              return (
                <View key={i} style={styles.chartBarWrapper}>
                  <View style={styles.chartBarTrack}>
                    <View style={[styles.chartBar, { height: `${heightPct}%` as any }]} />
                  </View>
                  <Text style={styles.chartLabel}>{'SEG,TER,QUA,QUI,SEX,SAB,DOM'.split(',')[i]}</Text>
                  {count > 0 && <Text style={styles.chartCount}>{count}</Text>}
                </View>
              );
            })}
          </View>
          {weeklyEngagement.every(v => v === 0) && (
            <Text style={styles.chartEmpty}>Nenhum registro de evolução nesta semana</Text>
          )}
        </View>

        {/* Alunos List */}
        <TouchableOpacity style={styles.alunosHeader} onPress={() => navigation.navigate('Alunos')}>
          <Text style={styles.sectionTitle}>Gerenciar Alunos</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('Alunos')}>
            <UserPlus size={16} color="#fff" />
          </TouchableOpacity>
        </TouchableOpacity>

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

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  loadingContainer: { flex: 1, backgroundColor: '#020617', justifyContent: 'center', alignItems: 'center' },

  // Top Bar
  topBar: {
    height: 64,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff08',
    backgroundColor: '#020617',
    paddingTop: Platform.OS === 'ios' ? 0 : 0,
    marginTop: Platform.OS === 'ios' ? 44 : 24,
  },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  logoFit: { fontSize: 20, fontWeight: '800', color: '#f1f5f9' },
  menuButton: { padding: 8 },

  // Full-screen Menu Overlay
  menuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#020617',
    zIndex: 100,
    elevation: 20,
    flexDirection: 'column',
  },
  menuHeader: {
    height: 64,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff08',
    marginTop: Platform.OS === 'ios' ? 44 : 24,
  },
  menuNav: { flex: 1, paddingHorizontal: 12, paddingTop: 12, gap: 4 },
  menuNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  menuNavItemActive: {
    backgroundColor: '#3b82f615',
    borderColor: '#3b82f625',
  },
  menuNavText: { fontSize: 14, fontWeight: '600', color: '#64748b', flex: 1 },
  menuNavTextActive: { color: '#3b82f6' },
  menuBadge: { backgroundColor: '#ffffff15', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  menuBadgeText: { color: '#94a3b8', fontSize: 10, fontWeight: '700' },
  menuFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#ffffff08',
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
  },
  menuUserRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  menuAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#ffffff10' },
  menuAvatarText: { color: '#f1f5f9', fontSize: 14, fontWeight: '700' },
  menuSair: { fontSize: 14, fontWeight: '600', color: '#f87171' },

  // Content
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  titleSection: { paddingTop: 28, marginBottom: 24 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 6 },
  title: { fontSize: 28, fontWeight: '900', color: '#f1f5f9' },
  subtitle: { fontSize: 14, color: '#64748b' },

  // Stat Cards - full width
  statCard: {
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statInfo: { flex: 1 },
  statLabel: { fontSize: 13, color: '#64748b', fontWeight: '500', marginBottom: 6 },
  statValue: { fontSize: 30, fontWeight: '900', color: '#f1f5f9' },
  statIconBox: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginLeft: 16 },

  // Engajamento
  sectionCard: { backgroundColor: '#0f172a', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#1e293b', marginTop: 8, marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#f1f5f9' },
  chartContainer: { height: 120, flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  chartBarWrapper: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  chartBarTrack: { width: '100%', height: '100%', justifyContent: 'flex-end' },
  chartBar: { width: '100%', backgroundColor: '#3b82f6', borderRadius: 4, minHeight: 4 },
  chartLabel: { color: '#475569', fontSize: 9, marginTop: 6, fontWeight: '700' },
  chartCount: { color: '#60a5fa', fontSize: 9, fontWeight: '800', marginTop: 2 },
  chartEmpty: { color: '#334155', fontSize: 12, textAlign: 'center', marginTop: 12 },

  // Alunos
  alunosHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  addButton: { width: 36, height: 36, backgroundColor: '#3b82f6', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  alunoCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', padding: 16, borderRadius: 20, marginBottom: 10, borderWidth: 1, borderColor: '#1e293b' },
  alunoAvatar: { width: 44, height: 44, backgroundColor: '#3b82f615', borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  alunoInitial: { color: '#3b82f6', fontSize: 18, fontWeight: '800' },
  alunoName: { color: '#f1f5f9', fontSize: 15, fontWeight: '700' },
  alunoSub: { color: '#64748b', fontSize: 12, marginTop: 2 },
  alunoStatus: { flexDirection: 'row', alignItems: 'center', gap: 5, marginRight: 10, backgroundColor: '#10b98115', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusDot: { width: 6, height: 6, backgroundColor: '#10b981', borderRadius: 3 },
  statusText: { color: '#10b981', fontSize: 10, fontWeight: '700' },
});

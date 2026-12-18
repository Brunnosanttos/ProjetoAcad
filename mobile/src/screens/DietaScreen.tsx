import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Platform, TouchableOpacity, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Apple, Flame, Beef, Wheat, Egg, Info } from 'lucide-react-native';
import { API_URL } from '../config/api';
import MainLayout from '../components/MainLayout';

const { width } = Dimensions.get('window');

export default function DietaScreen({ navigation }: any) {
  const [dieta, setDieta] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDieta();
  }, []);

  const fetchDieta = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr || '{}');
      const alunoId = user.aluno?.id;

      if (!alunoId) {
        setLoading(false);
        return;
      }

      const res = await fetch(`${API_URL}/dietas?aluno_id=${alunoId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setDieta(data[0] || null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout navigation={navigation} currentRoute="Dieta">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      </MainLayout>
    );
  }

  if (!dieta) {
    return (
      <MainLayout navigation={navigation} currentRoute="Dieta">
        <View style={styles.emptyContainer}>
          <Apple size={64} color="#1e293b" />
          <Text style={styles.emptyText}>Nenhuma dieta cadastrada ainda.</Text>
        </View>
      </MainLayout>
    );
  }

  const alimentos = dieta.alimentos || [];
  const totalKcal = alimentos.reduce((s: number, a: any) => s + ((a.alimento.calorias * a.quantidade) / 100), 0);
  const totalProt = alimentos.reduce((s: number, a: any) => s + ((a.alimento.proteina * a.quantidade) / 100), 0);
  const totalCarb = alimentos.reduce((s: number, a: any) => s + ((a.alimento.carboidrato * a.quantidade) / 100), 0);
  const totalGord = alimentos.reduce((s: number, a: any) => s + ((a.alimento.gordura * a.quantidade) / 100), 0);

  // Calculate percentages for the stacked bar
  const totalMacros = totalProt + totalCarb + totalGord || 1;
  const protPct = (totalProt / totalMacros) * 100;
  const carbPct = (totalCarb / totalMacros) * 100;
  const gordPct = (totalGord / totalMacros) * 100;

  return (
    <MainLayout navigation={navigation} currentRoute="Dieta">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Minha Dieta</Text>
          <Text style={styles.subtitle}>Plano alimentar definido pelo seu personal trainer.</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Macros Grid */}
          <View style={styles.statsGrid}>
            {[
              { label: 'CALORIAS', val: Math.round(totalKcal), unit: 'kcal', icon: Flame, color: '#f97316' },
              { label: 'PROTEÍNAS', val: Math.round(totalProt), unit: 'g', icon: Beef, color: '#10b981' },
              { label: 'CARBOIDRATOS', val: Math.round(totalCarb), unit: 'g', icon: Wheat, color: '#3b82f6' },
              { label: 'GORDURAS', val: Math.round(totalGord), unit: 'g', icon: Egg, color: '#fbbf24' },
            ].map((s, i) => (
              <View key={i} style={styles.statCard}>
                <View style={styles.statHeader}>
                  <s.icon size={14} color={s.color} />
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
                <View style={styles.valRow}>
                  <Text style={[styles.statVal, { color: s.color }]}>{s.val}</Text>
                  <Text style={styles.statUnit}>{s.unit}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Distribution Card */}
          <View style={styles.distributionCard}>
             <Text style={styles.sectionTitle}>Distribuição de Macros</Text>
             <View style={styles.stackedBar}>
                <View style={[styles.barPart, { width: `${protPct}%`, backgroundColor: '#10b981', borderTopLeftRadius: 6, borderBottomLeftRadius: 6 }]} />
                <View style={[styles.barPart, { width: `${carbPct}%`, backgroundColor: '#3b82f6' }]} />
                <View style={[styles.barPart, { width: `${gordPct}%`, backgroundColor: '#fbbf24', borderTopRightRadius: 6, borderBottomRightRadius: 6 }]} />
             </View>
             <View style={styles.legendRow}>
                <View style={styles.legendItem}><View style={[styles.dot, {backgroundColor: '#10b981'}]} /><Text style={styles.legendText}>Proteína</Text></View>
                <View style={styles.legendItem}><View style={[styles.dot, {backgroundColor: '#3b82f6'}]} /><Text style={styles.legendText}>Carboidrato</Text></View>
                <View style={styles.legendItem}><View style={[styles.dot, {backgroundColor: '#fbbf24'}]} /><Text style={styles.legendText}>Gordura</Text></View>
             </View>
          </View>

          {/* Food Table */}
          <View style={styles.tableCard}>
             <View style={styles.tableHeader}>
                <Text style={styles.tableTitle}>Alimentos do Plano</Text>
                <View style={styles.countBadge}><Text style={styles.countText}>{alimentos.length} itens</Text></View>
             </View>

             <View style={styles.tHead}>
                <Text style={[styles.tCol, { flex: 2 }]}>ALIMENTO</Text>
                <Text style={[styles.tCol, { textAlign: 'center' }]}>QTD</Text>
                <Text style={[styles.tCol, { textAlign: 'right' }]}>KCAL</Text>
             </View>

             {alimentos.map((item: any) => (
               <View key={item.id} style={styles.tRow}>
                  <Text style={[styles.foodName, { flex: 2 }]}>{item.alimento.nome}</Text>
                  <Text style={[styles.foodQty, { textAlign: 'center' }]}>{item.quantidade}g</Text>
                  <Text style={[styles.foodKcal, { textAlign: 'right' }]}>{Math.round((item.alimento.calorias * item.quantidade) / 100)}</Text>
               </View>
             ))}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  loadingContainer: { flex: 1, backgroundColor: '#020617', justifyContent: 'center' },
  emptyContainer: { 
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#0f172a', 
    borderRadius: 32, 
    padding: 60, 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
    borderStyle: 'dashed'
  },
  emptyText: { color: '#64748b', fontSize: 16, textAlign: 'center', fontWeight: '500', lineHeight: 24 },
  header: { padding: 24, paddingTop: 20 },
  title: { fontSize: 32, fontWeight: '900', color: '#fff' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 8, lineHeight: 20 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24 },
  statCard: { width: '48%', backgroundColor: '#0f172a', borderRadius: 24, padding: 20, marginBottom: 12, borderWidth: 1, borderColor: '#1e293b' },
  statHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  statLabel: { color: '#64748b', fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  valRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  statVal: { fontSize: 32, fontWeight: '900' },
  statUnit: { color: '#64748b', fontSize: 14, marginBottom: 6, fontWeight: 'bold' },

  distributionCard: { backgroundColor: '#0f172a', borderRadius: 32, padding: 24, borderWidth: 1, borderColor: '#1e293b', marginBottom: 24 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 20 },
  stackedBar: { height: 12, backgroundColor: '#1e293b', borderRadius: 6, flexDirection: 'row', overflow: 'hidden' },
  barPart: { height: '100%' },
  legendRow: { flexDirection: 'row', justifyContent: 'flex-start', gap: 16, marginTop: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: '#64748b', fontSize: 12, fontWeight: 'medium' },

  tableCard: { backgroundColor: '#0f172a', borderRadius: 32, padding: 24, borderWidth: 1, borderColor: '#1e293b' },
  tableHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  tableTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  countBadge: { backgroundColor: '#1e293b', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  countText: { color: '#64748b', fontSize: 11, fontWeight: 'bold' },

  tHead: { flexDirection: 'row', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#1e293b', marginBottom: 12 },
  tCol: { color: '#475569', fontSize: 11, fontWeight: '900', flex: 1 },
  tRow: { flexDirection: 'row', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#1e293b50', alignItems: 'center' },
  foodName: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  foodQty: { color: '#64748b', fontSize: 14, flex: 1, fontWeight: 'medium' },
  foodKcal: { color: '#f97316', fontSize: 15, fontWeight: '900', flex: 1 }
});



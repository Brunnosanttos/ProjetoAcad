import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DietaScreen() {
  const [dieta, setDieta] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const API_URL = Platform.OS === 'web' ? 'http://localhost:3001' : 'http://10.0.2.2:3001';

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
        // Assuming the first dieta is the active one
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
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (!dieta) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: '#64748b', fontSize: 16 }}>Nenhuma dieta cadastrada ainda.</Text>
      </View>
    );
  }

  const alimentos = dieta.alimentos || [];
  const totalKcal = alimentos.reduce((s: number, a: any) => s + ((a.alimento.calorias * a.quantidade) / 100), 0);
  const totalProt = alimentos.reduce((s: number, a: any) => s + ((a.alimento.proteina * a.quantidade) / 100), 0);
  const totalCarb = alimentos.reduce((s: number, a: any) => s + ((a.alimento.carboidrato * a.quantidade) / 100), 0);

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Plano Alimentar</Text>
      <Text style={styles.headerSubtitle}>Objetivo: Hipertrofia</Text>
      
      {/* Macros */}
      <View style={styles.macrosContainer}>
        <View style={styles.macroBox}>
          <Text style={styles.macroLabel}>KCAL</Text>
          <Text style={[styles.macroValue, {color: '#f97316'}]}>{Math.round(totalKcal)}</Text>
        </View>
        <View style={styles.macroBox}>
          <Text style={styles.macroLabel}>CARB</Text>
          <Text style={[styles.macroValue, {color: '#3b82f6'}]}>{Math.round(totalCarb)}g</Text>
        </View>
        <View style={styles.macroBox}>
          <Text style={styles.macroLabel}>PROT</Text>
          <Text style={[styles.macroValue, {color: '#10b981'}]}>{Math.round(totalProt)}g</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 }}>
        {alimentos.map((item: any) => (
          <View key={item.id} style={styles.mealCard}>
            <View style={styles.mealHeader}>
              <Text style={styles.mealName}>{item.alimento.nome}</Text>
              <Text style={styles.mealTime}>{item.quantidade}g</Text>
            </View>
            <Text style={styles.mealItems}>
              P: {Math.round((item.alimento.proteina * item.quantidade) / 100)}g | 
              C: {Math.round((item.alimento.carboidrato * item.quantidade) / 100)}g | 
              {Math.round((item.alimento.calorias * item.quantidade) / 100)} Kcal
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', padding: 16 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 12 },
  headerSubtitle: { fontSize: 16, color: '#94a3b8', marginBottom: 24 },
  
  macrosContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24, paddingHorizontal: 4 },
  macroBox: { backgroundColor: '#0f172a', borderRadius: 12, padding: 16, alignItems: 'center', flex: 1, marginHorizontal: 4, borderWidth: 1, borderColor: '#1e293b' },
  macroLabel: { color: '#64748b', fontSize: 12, fontWeight: 'bold', marginBottom: 8 },
  macroValue: { fontSize: 20, fontWeight: '900' },
  
  mealCard: { backgroundColor: '#0f172a', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#1e293b' },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  mealName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  mealTime: { color: '#3b82f6', fontSize: 14, fontWeight: 'bold', backgroundColor: '#3b82f620', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  mealItems: { color: '#cbd5e1', fontSize: 15, lineHeight: 22 }
});

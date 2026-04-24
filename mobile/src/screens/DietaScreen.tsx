import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function DietaScreen() {
  const dieta = {
    objetivo: 'Hipertrofia Mágica',
    macros: { kcal: 2800, carb: 350, prot: 180, gord: 75 },
    refeicoes: [
      { id: 1, nome: 'Café da Manhã', horario: '08:00', itens: '4 Ovos, 2 Pães, Café' },
      { id: 2, nome: 'Almoço', horario: '13:00', itens: '200g Arroz, 150g Frango, Salada' },
      { id: 3, nome: 'Pré-Treino', horario: '17:30', itens: 'Whey Protein, Banana, Aveia' },
      { id: 4, nome: 'Jantar', horario: '21:00', itens: '150g Arroz, 150g Carne, Legumes' }
    ]
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Plano Alimentar</Text>
      <Text style={styles.headerSubtitle}>Objetivo: {dieta.objetivo}</Text>
      
      {/* Macros */}
      <View style={styles.macrosContainer}>
        <View style={styles.macroBox}>
          <Text style={styles.macroLabel}>KCAL</Text>
          <Text style={[styles.macroValue, {color: '#f97316'}]}>{dieta.macros.kcal}</Text>
        </View>
        <View style={styles.macroBox}>
          <Text style={styles.macroLabel}>CARB</Text>
          <Text style={[styles.macroValue, {color: '#3b82f6'}]}>{dieta.macros.carb}g</Text>
        </View>
        <View style={styles.macroBox}>
          <Text style={styles.macroLabel}>PROT</Text>
          <Text style={[styles.macroValue, {color: '#10b981'}]}>{dieta.macros.prot}g</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 }}>
        {dieta.refeicoes.map(ref => (
          <View key={ref.id} style={styles.mealCard}>
            <View style={styles.mealHeader}>
              <Text style={styles.mealName}>{ref.nome}</Text>
              <Text style={styles.mealTime}>{ref.horario}</Text>
            </View>
            <Text style={styles.mealItems}>{ref.itens}</Text>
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

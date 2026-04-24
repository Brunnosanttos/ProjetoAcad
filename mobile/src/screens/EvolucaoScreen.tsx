import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function EvolucaoScreen() {
  const history = [
    { data: 'Nov', peso: 82.5 },
    { data: 'Dez', peso: 81.0 },
    { data: 'Jan', peso: 79.5 },
    { data: 'Fev', peso: 78.0 },
    { data: 'Mar', peso: 77.2 },
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>Minha Evolução</Text>
      <Text style={styles.headerSubtitle}>Acompanhe seus resultados mensais</Text>

      {/* Pseudo-Graph using Flexbox */}
      <View style={styles.graphCard}>
        <Text style={styles.graphTitle}>Progresso de Peso</Text>
        <Text style={styles.currentWeight}>77.2 kg</Text>
        
        <View style={styles.graphArea}>
            {history.map((h, i) => {
              const hPercent = ((h.peso - 70) / 20) * 100;
              return (
                <View key={i} style={styles.barContainer}>
                  <Text style={styles.barLabel}>{h.peso}</Text>
                  <View style={[styles.bar, { height: `${hPercent}%` }]} />
                  <Text style={styles.barDate}>{h.data}</Text>
                </View>
              )
            })}
        </View>
      </View>

      <View style={styles.metricsCard}>
        <Text style={styles.metricsTitle}>Métricas Corporais</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Gordura Corporal (BF)</Text>
          <Text style={styles.metricValue}>13.8 %</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Cintura</Text>
          <Text style={styles.metricValue}>81 cm</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Braço Direito</Text>
          <Text style={styles.metricValue}>38.5 cm</Text>
        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', padding: 16 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 12 },
  headerSubtitle: { fontSize: 16, color: '#94a3b8', marginBottom: 24 },
  
  graphCard: { backgroundColor: '#0f172a', borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#1e293b' },
  graphTitle: { color: '#94a3b8', fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase' },
  currentWeight: { color: '#10b981', fontSize: 32, fontWeight: '900', marginBottom: 24 },
  
  graphArea: { height: 180, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderBottomWidth: 1, borderBottomColor: '#334155', paddingBottom: 8 },
  barContainer: { alignItems: 'center', width: width / 7, height: '100%', justifyContent: 'flex-end' },
  bar: { width: 14, backgroundColor: '#3b82f6', borderRadius: 4, marginTop: 4 },
  barLabel: { color: '#f8fafc', fontSize: 10, fontWeight: 'bold' },
  barDate: { color: '#64748b', fontSize: 12, marginTop: 8 },

  metricsCard: { backgroundColor: '#0f172a', borderRadius: 16, padding: 20, marginBottom: 32, borderWidth: 1, borderColor: '#1e293b' },
  metricsTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  metricLabel: { color: '#cbd5e1', fontSize: 16 },
  metricValue: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

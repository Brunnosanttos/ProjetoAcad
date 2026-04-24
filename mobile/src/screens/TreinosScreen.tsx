import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

const treinosMock = [
  { id: '1', nome: 'Hipertrofia A', tipo: 'Peito e Triceps', exercicios: 6 },
  { id: '2', nome: 'Hipertrofia B', tipo: 'Costas e Biceps', exercicios: 7 },
  { id: '3', nome: 'Cardio', tipo: 'HIIT', exercicios: 4 },
];

export default function TreinosScreen() {
  const [concluidos, setConcluidos] = useState<string[]>([]);

  const toggleConclusao = (id: string) => {
    if (concluidos.includes(id)) {
      setConcluidos(concluidos.filter(item => item !== id));
    } else {
      setConcluidos([...concluidos, id]);
    }
  };

  const renderItem = ({ item }: any) => {
    const isFeito = concluidos.includes(item.id);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>{item.nome}</Text>
            <Text style={styles.cardSubtitle}>{item.tipo} • {item.exercicios} exercícios</Text>
          </View>
        </View>
        <TouchableOpacity 
          style={[styles.actionButton, isFeito ? styles.buttonFeito : styles.buttonPendente]}
          onPress={() => toggleConclusao(item.id)}
        >
          <Text style={styles.buttonText}>{isFeito ? '✔ Concluído' : '▶ Iniciar Treino'}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Meus Treinos</Text>
      <Text style={styles.headerSubtitle}>Bora pra cima! 🔥</Text>
      
      <FlatList 
        data={treinosMock}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: 16 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', padding: 16 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 12 },
  headerSubtitle: { fontSize: 16, color: '#94a3b8', marginBottom: 16 },
  card: { backgroundColor: '#0f172a', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#1e293b' },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#f8fafc' },
  cardSubtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  cardHeader: { marginBottom: 16 },
  actionButton: { padding: 14, borderRadius: 12, alignItems: 'center' },
  buttonPendente: { backgroundColor: '#3b82f6' },
  buttonFeito: { backgroundColor: '#10b981' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});

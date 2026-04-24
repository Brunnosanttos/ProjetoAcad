import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function TreinosScreen() {
  const [treinos, setTreinos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [concluidos, setConcluidos] = useState<string[]>([]);

  const API_URL = Platform.OS === 'web' ? 'http://localhost:3001' : 'http://10.0.2.2:3001';

  useEffect(() => {
    fetchTreinos();
  }, []);

  const fetchTreinos = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/treinos`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTreinos(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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
            <Text style={styles.cardSubtitle}>
              {item.descricao || 'Sem descrição'} • {item.exercicios?.length || 0} exercícios
            </Text>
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

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Meus Treinos</Text>
      <Text style={styles.headerSubtitle}>Bora pra cima! 🔥</Text>
      
      {treinos.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: '#64748b', fontSize: 16 }}>Nenhum treino atribuído ainda.</Text>
        </View>
      ) : (
        <FlatList 
          data={treinos}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingVertical: 16 }}
        />
      )}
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

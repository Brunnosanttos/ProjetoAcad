import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Platform, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dumbbell, ChevronDown, ChevronUp, Play, CheckCircle2 } from 'lucide-react-native';
import { API_URL } from '../config/api';
import MainLayout from '../components/MainLayout';

export default function TreinosScreen({ navigation }: any) {
  const [treinos, setTreinos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [concluidos, setConcluidos] = useState<string[]>([]);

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
        // Fetch detailed training with exercises
        const detailed = await Promise.all(
          data.map((t: any) =>
            fetch(`${API_URL}/treinos/${t.id}`, { headers: { 'Authorization': `Bearer ${token}` } })
              .then(r => r.ok ? r.json() : t)
          )
        );
        setTreinos(detailed);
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

  if (loading) {
    return (
      <MainLayout navigation={navigation} currentRoute="Treinos">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      </MainLayout>
    );
  }

  return (
    <MainLayout navigation={navigation} currentRoute="Treinos">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Meus Treinos</Text>
          <Text style={styles.subtitle}>Bora pra cima! 🔥</Text>
        </View>

        {treinos.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Dumbbell size={64} color="#1e293b" />
            <Text style={styles.emptyText}>Nenhum treino atribuído ainda.</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {treinos.map((treino) => {
              const isExpanded = expandedId === treino.id;
              const isDone = concluidos.includes(treino.id);
              const exercicios = treino.exercicios || [];

              return (
                <View key={treino.id} style={[styles.card, isDone && styles.cardDone]}>
                  <TouchableOpacity 
                    activeOpacity={0.7}
                    style={styles.cardHeader}
                    onPress={() => setExpandedId(isExpanded ? null : treino.id)}
                  >
                    <View style={styles.headerInfo}>
                      <View style={[styles.iconBox, isDone && styles.iconBoxDone]}>
                        <Dumbbell size={20} color={isDone ? '#fff' : '#3b82f6'} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>{treino.nome}</Text>
                        <Text style={styles.cardSubtitle}>
                          {exercicios.length} exercícios • {treino.descricao || 'Foco total'}
                        </Text>
                      </View>
                      {isExpanded ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                    </View>
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.expandedContent}>
                      <View style={styles.divider} />
                      {exercicios.map((ex: any, idx: number) => (
                        <View key={ex.id} style={styles.exerciseItem}>
                          <View style={styles.exerciseIndex}>
                            <Text style={styles.exerciseIndexText}>{idx + 1}</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.exerciseName}>{ex.exercicio?.nome}</Text>
                            <Text style={styles.exerciseMetrics}>
                              {ex.series} séries × {ex.repeticoes} reps {ex.carga ? `• ${ex.carga}` : ''}
                            </Text>
                          </View>
                        </View>
                      ))}
                      
                      <TouchableOpacity 
                        style={[styles.actionButton, isDone ? styles.buttonDone : styles.buttonStart]}
                        onPress={() => toggleConclusao(treino.id)}
                      >
                        {isDone ? <CheckCircle2 size={18} color="#10b981" /> : <Play size={18} color="#fff" />}
                        <Text style={[styles.buttonText, isDone && styles.buttonTextDone]}>
                          {isDone ? 'Concluído' : 'Iniciar Treino'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  loadingContainer: { flex: 1, backgroundColor: '#020617', justifyContent: 'center' },
  header: { padding: 24, paddingTop: 20 },
  title: { fontSize: 32, fontWeight: '900', color: '#fff' },
  subtitle: { fontSize: 16, color: '#94a3b8', marginTop: 4 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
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
  
  card: { 
    backgroundColor: '#0f172a', 
    borderRadius: 32, 
    marginBottom: 16, 
    borderWidth: 1, 
    borderColor: '#1e293b',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8
      },
      android: {
        elevation: 4
      }
    })
  },
  cardDone: { borderColor: '#10b98150', backgroundColor: '#064e3b15' },
  cardHeader: { padding: 24 },
  headerInfo: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  iconBox: { width: 56, height: 56, backgroundColor: '#3b82f615', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  iconBoxDone: { backgroundColor: '#10b981' },
  cardTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  cardSubtitle: { color: '#64748b', fontSize: 13, marginTop: 4 },
  
  expandedContent: { paddingHorizontal: 24, paddingBottom: 24 },
  divider: { height: 1, backgroundColor: '#1e293b', marginBottom: 24 },
  exerciseItem: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20, backgroundColor: '#ffffff05', padding: 12, borderRadius: 16, borderWidth: 1, borderColor: '#ffffff05' },
  exerciseIndex: { width: 32, height: 32, backgroundColor: '#3b82f620', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  exerciseIndexText: { color: '#3b82f6', fontSize: 13, fontWeight: 'black' },
  exerciseName: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  exerciseMetrics: { color: '#94a3b8', fontSize: 12, marginTop: 4 },
  
  actionButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10, 
    padding: 18, 
    borderRadius: 20, 
    marginTop: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6
      },
      android: {
        elevation: 0 // handled by button colors mostly
      }
    })
  },
  buttonStart: { backgroundColor: '#3b82f6' },
  buttonDone: { backgroundColor: '#10b98120', borderWidth: 1, borderColor: '#10b98140' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  buttonTextDone: { color: '#10b981' }
});

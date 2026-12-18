import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Platform, TouchableOpacity, Dimensions, Modal, Image, Animated, UIManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TrendingUp, Scale, Activity, ChevronRight, FileText, Camera, X, Ruler, Target, Info } from 'lucide-react-native';
import { API_URL } from '../config/api';
import MainLayout from '../components/MainLayout';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function EvolucaoScreen({ navigation }: any) {
  const [evolucoes, setEvolucoes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvo, setSelectedEvo] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [fullImage, setFullImage] = useState<string | null>(null);
  const [showDetailedMeasures, setShowDetailedMeasures] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    fetchEvolucoes();
  }, []);

  const fetchEvolucoes = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr || '{}');
      const alunoId = user.aluno?.id;

      if (!alunoId) {
        setLoading(false);
        return;
      }

      const [resEvo, resAva] = await Promise.all([
        fetch(`${API_URL}/evolucao?aluno_id=${alunoId}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_URL}/avaliacoes/aluno/${alunoId}`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      let evos = [];
      let avas = [];
      if (resEvo.ok) evos = await resEvo.json();
      if (resAva.ok) avas = await resAva.json();

      const combined = [...evos, ...avas].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
      setEvolucoes(combined);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDetails = (evo: any) => {
    setSelectedEvo(evo);
    setModalVisible(true);
  };

  const toggleDetails = () => {
    if (!showDetailedMeasures) {
      setShowDetailedMeasures(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true
      }).start(() => setShowDetailedMeasures(false));
    }
  };

  if (loading) {
    return (
      <MainLayout navigation={navigation} currentRoute="Evolução">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      </MainLayout>
    );
  }

  const latest = evolucoes[0];

  return (
    <MainLayout navigation={navigation} currentRoute="Evolução">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Evolução</Text>
          <Text style={styles.subtitle}>Seus resultados em tempo real</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Latest Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={[styles.statBox, { borderColor: '#3b82f630' }]}>
              <Scale size={18} color="#3b82f6" />
              <Text style={styles.statLabel}>Peso Atual</Text>
              <Text style={styles.statValue}>{latest?.peso || '—'} <Text style={styles.unit}>kg</Text></Text>
            </View>
            <View style={[styles.statBox, { borderColor: '#f59e0b30' }]}>
              <Activity size={18} color="#f59e0b" />
              <Text style={styles.statLabel}>Gordura</Text>
              <Text style={[styles.statValue, { color: '#f59e0b' }]}>{latest?.percentual_gordura ?? latest?.medidas?.bf ?? '—'}<Text style={styles.unit}>%</Text></Text>
            </View>
          </View>
          
          {/* Weight Evolution Chart */}
          {evolucoes.length > 0 && (
            <View style={styles.chartSection}>
              <Text style={styles.sectionTitle}>Evolução de Peso</Text>
              <View style={styles.chartCard}>
                <View style={styles.chartContainer}>
                  {(() => {
                    const data = [...evolucoes].slice(0, 6).reverse();
                    const weights = data.map(e => e.peso || 0);
                    const maxWeight = Math.max(...weights);
                    const minWeight = Math.min(...weights);
                    // Use a fixed 5kg below the minimum as baseline — shows variation clearly without exaggerating
                    const baseline = Math.max(0, minWeight - 5);

                    return data.map((evo, i) => {
                      const value = evo.peso || 0;
                      const percentage = maxWeight > baseline 
                        ? ((value - baseline) / (maxWeight - baseline)) * 100 
                        : 80; // Default if all same

                      return (
                        <View key={i} style={styles.barWrapper}>
                          <View style={styles.barValueBox}>
                             <Text style={styles.barValueText}>{value}kg</Text>
                          </View>
                          <View style={styles.barBackground}>
                            <LinearGradient
                              colors={['#3b82f6', '#1d4ed8']}
                              style={[styles.barFill, { height: `${Math.max(percentage, 10)}%` }]}
                            />
                          </View>
                          <Text style={styles.barDate}>
                            {new Date(evo.data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                          </Text>
                        </View>
                      );
                    });
                  })()}
                </View>
              </View>
            </View>
          )}

          {/* History List */}
          <Text style={styles.sectionTitle}>Histórico de Avaliações</Text>
          
          {evolucoes.map((evo, index) => (
            <TouchableOpacity 
              key={evo.id || index} 
              style={styles.historyCard} 
              activeOpacity={0.7}
              onPress={() => openDetails(evo)}
            >
              <View style={styles.historyHeader}>
                <View style={styles.dateBox}>
                  <Text style={styles.dateDay}>{new Date(evo.data).getDate()}</Text>
                  <Text style={styles.dateMonth}>
                    {new Date(evo.data).toLocaleDateString('pt-BR', { month: 'short' }).toUpperCase()}
                  </Text>
                </View>
                
                <View style={{ flex: 1, marginLeft: 16 }}>
                  <Text style={styles.historyTitle}>
                    {evo.protocolo ? `Avaliação ${evo.protocolo}` : 'Registro de Peso'}
                  </Text>
                  <View style={styles.historyMetrics}>
                    <Text style={styles.metricItem}>{evo.peso}kg</Text>
                    <Text style={styles.metricDivider}>•</Text>
                    <Text style={styles.metricItem}>{evo.percentual_gordura ?? evo.medidas?.bf ?? '—'}% BF</Text>
                  </View>
                </View>

                <View style={styles.historyActions}>
                  {evo.fotos?.length > 0 && <Camera size={16} color="#3b82f6" style={{marginRight: 8}} />}
                  <ChevronRight size={20} color="#334155" />
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {evolucoes.length === 0 && (
            <View style={styles.emptyBox}>
              <TrendingUp size={48} color="#1e293b" />
              <Text style={styles.emptyText}>Nenhuma avaliação encontrada.</Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Details Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Detalhes da Avaliação</Text>
                <Text style={styles.modalDate}>{selectedEvo && new Date(selectedEvo.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <X size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
              {/* Top Stats */}
              <View style={styles.modalStatsGrid}>
                <View style={styles.modalStatItem}>
                  <Text style={styles.modalStatLabel}>Peso</Text>
                  <Text style={styles.modalStatValue}>{selectedEvo?.peso}kg</Text>
                </View>
                <View style={styles.modalStatItem}>
                  <Text style={styles.modalStatLabel}>Gordura (BF)</Text>
                  <Text style={[styles.modalStatValue, {color: '#f59e0b'}]}>{selectedEvo?.percentual_gordura ?? selectedEvo?.medidas?.bf ?? '—'}%</Text>
                </View>
              </View>

              {/* Expandable Measures Section */}
              <TouchableOpacity 
                style={styles.expandButton} 
                activeOpacity={0.7}
                onPress={toggleDetails}
              >
                <View style={styles.expandLeft}>
                   <Activity size={20} color="#3b82f6" />
                   <View style={{ flex: 1 }}>
                     <Text style={styles.expandTitle}>VER MEDIDAS DETALHADAS</Text>
                   </View>
                </View>
                <Text style={styles.expandAction}>{showDetailedMeasures ? 'Ocultar' : 'Ver Mais'}</Text>
              </TouchableOpacity>

              {showDetailedMeasures && (
                <Animated.View style={{ 
                  opacity: fadeAnim,
                  transform: [{
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-20, 0]
                    })
                  }]
                }}>
                  {/* Medidas Section */}
                  <View style={styles.modalSection}>
                    <View style={styles.sectionIconTitle}>
                      <Ruler size={18} color="#3b82f6" />
                      <Text style={styles.modalSectionTitle}>Medidas (cm)</Text>
                    </View>
                    <View style={styles.measuresGrid}>
                      {[
                        { label: 'Pescoço', val: selectedEvo?.pescoco },
                        { label: 'Ombro', val: selectedEvo?.ombro },
                        { label: 'Tórax', val: selectedEvo?.torax },
                        { label: 'Cintura', val: selectedEvo?.cintura },
                        { label: 'Abdome', val: selectedEvo?.abdome },
                        { label: 'Quadril', val: selectedEvo?.quadril },
                        { label: 'Braço Dir.', val: selectedEvo?.braco_dir },
                        { label: 'Braço Esq.', val: selectedEvo?.braco_esq },
                        { label: 'Coxa Dir.', val: selectedEvo?.coxa_dir },
                        { label: 'Coxa Esq.', val: selectedEvo?.coxa_esq },
                      ].map((m, i) => m.val && (
                        <View key={i} style={styles.measureItem}>
                          <Text style={styles.measureLabel}>{m.label}</Text>
                          <Text style={styles.measureValue}>{m.val}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {/* Dobras Section */}
                  {(selectedEvo?.dobra_tricipital || selectedEvo?.dobra_abdominal) && (
                    <View style={styles.modalSection}>
                      <View style={styles.sectionIconTitle}>
                        <Target size={18} color="#10b981" />
                        <Text style={styles.modalSectionTitle}>Dobras Cutâneas (mm)</Text>
                      </View>
                      <View style={styles.measuresGrid}>
                        {[
                          { label: 'Tricipital', val: selectedEvo?.dobra_tricipital },
                          { label: 'Subescapular', val: selectedEvo?.dobra_subescapular },
                          { label: 'Supra-ilíaca', val: selectedEvo?.dobra_suprailiaca },
                          { label: 'Abdominal', val: selectedEvo?.dobra_abdominal },
                          { label: 'Peitoral', val: selectedEvo?.dobra_peitoral },
                          { label: 'Axilar Média', val: selectedEvo?.dobra_axilar_media },
                          { label: 'Coxa', val: selectedEvo?.dobra_coxa },
                        ].map((d, i) => d.val && (
                          <View key={i} style={styles.measureItem}>
                            <Text style={styles.measureLabel}>{d.label}</Text>
                            <Text style={[styles.measureValue, {color: '#10b981'}]}>{d.val}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                </Animated.View>
              )}

              {/* Photos Section */}
              {selectedEvo?.fotos?.length > 0 && (
                <View style={styles.modalSection}>
                  <View style={styles.sectionIconTitle}>
                    <Camera size={18} color="#8b5cf6" />
                    <Text style={styles.modalSectionTitle}>Fotos do Registro</Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photosScroll}>
                    {selectedEvo.fotos.map((foto: string, i: number) => (
                      <TouchableOpacity key={i} onPress={() => setFullImage(foto)} activeOpacity={0.9}>
                        <Image source={{ uri: foto }} style={styles.evoImage} />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Observations */}
              {selectedEvo?.observacoes && (
                <View style={styles.modalSection}>
                  <View style={styles.sectionIconTitle}>
                    <Info size={18} color="#94a3b8" />
                    <Text style={styles.modalSectionTitle}>Observações</Text>
                  </View>
                  <View style={styles.obsBox}>
                    <Text style={styles.obsTextContent}>{selectedEvo.observacoes}</Text>
                  </View>
                </View>
              )}

              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Full Screen Image Modal */}
      <Modal
        visible={!!fullImage}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setFullImage(null)}
      >
        <View style={styles.fullImageOverlay}>
          <TouchableOpacity 
            style={styles.fullImageClose} 
            onPress={() => setFullImage(null)}
          >
            <X size={32} color="#fff" />
          </TouchableOpacity>
          {fullImage && (
            <Image 
              source={{ uri: fullImage }} 
              style={styles.fullImage} 
              resizeMode="contain" 
            />
          )}
        </View>
      </Modal>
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
  
  statsGrid: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  statBox: { flex: 1, backgroundColor: '#0f172a', borderRadius: 24, padding: 20, borderWidth: 1, alignItems: 'center' },
  statLabel: { color: '#64748b', fontSize: 12, fontWeight: 'bold', marginVertical: 8, textTransform: 'uppercase' },
  statValue: { color: '#fff', fontSize: 24, fontWeight: '900' },
  unit: { fontSize: 12, color: '#64748b', fontWeight: 'normal' },
  
  chartSection: { marginBottom: 32 },
  chartCard: { 
    backgroundColor: '#0f172a', 
    borderRadius: 32, 
    padding: 24, 
    borderWidth: 1, 
    borderColor: '#1e293b' 
  },
  chartContainer: { 
    height: 200, 
    flexDirection: 'row', 
    alignItems: 'flex-end', 
    justifyContent: 'center',
    gap: 12,
    paddingTop: 40
  },
  barWrapper: { alignItems: 'center', width: 45 },
  barValueBox: { marginBottom: 10, position: 'absolute', top: -30 },
  barValueText: { color: '#3b82f6', fontSize: 11, fontWeight: '900' },
  barBackground: { 
    width: 38, 
    height: 120, 
    backgroundColor: '#1e293b80', 
    borderRadius: 12, 
    overflow: 'hidden', 
    justifyContent: 'flex-end',
    borderWidth: 1,
    borderColor: '#ffffff05'
  },
  barFill: { width: '100%', borderRadius: 10 },
  barDate: { color: '#64748b', fontSize: 10, marginTop: 14, fontWeight: 'bold' },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 16, marginLeft: 4 },
  historyCard: { 
    backgroundColor: '#0f172a', 
    borderRadius: 20, 
    padding: 16, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: '#1e293b' 
  },
  historyHeader: { flexDirection: 'row', alignItems: 'center' },
  dateBox: { 
    width: 52, 
    height: 52, 
    backgroundColor: '#1e293b', 
    borderRadius: 14, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  dateDay: { color: '#fff', fontSize: 18, fontWeight: 'black' },
  dateMonth: { color: '#3b82f6', fontSize: 10, fontWeight: 'bold' },
  historyTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  historyMetrics: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  metricItem: { color: '#64748b', fontSize: 13 },
  metricDivider: { color: '#334155' },
  historyActions: { flexDirection: 'row', alignItems: 'center' },

  emptyBox: { 
    marginHorizontal: 4,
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

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#0f172a', borderTopLeftRadius: 32, borderTopRightRadius: 32, height: height * 0.85, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  modalDate: { color: '#64748b', fontSize: 14, marginTop: 4 },
  closeBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center' },
  modalScroll: { paddingBottom: 40 },

  modalStatsGrid: { flexDirection: 'row', gap: 16, marginBottom: 32 },
  modalStatItem: { flex: 1, backgroundColor: '#1e293b50', padding: 16, borderRadius: 20, borderSize: 1, borderColor: '#ffffff10' },
  modalStatLabel: { color: '#64748b', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 8 },
  modalStatValue: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  
  expandButton: { 
    backgroundColor: '#0f172a', 
    borderRadius: 20, 
    padding: 20, 
    flexDirection: 'row', 
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#1e293b'
  },
  expandLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  expandTitle: { color: '#fff', fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  expandAction: { color: '#3b82f6', fontSize: 13, fontWeight: 'bold', marginLeft: 12 },

  modalSection: { marginBottom: 32 },
  sectionIconTitle: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  modalSectionTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  measuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  measureItem: { width: (width - 64) / 2, backgroundColor: '#1e293b', padding: 12, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  measureLabel: { color: '#94a3b8', fontSize: 12 },
  measureValue: { color: '#fff', fontSize: 14, fontWeight: 'bold' },

  photosScroll: { flexDirection: 'row', marginTop: 8 },
  evoImage: { width: 140, height: 180, borderRadius: 16, marginRight: 12, backgroundColor: '#1e293b' },

  obsBox: { backgroundColor: '#1e293b50', padding: 16, borderRadius: 16, borderSize: 1, borderColor: '#ffffff05' },
  obsTextContent: { color: '#94a3b8', fontSize: 14, lineHeight: 22 },

  // Full Screen Image
  fullImageOverlay: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  fullImage: { width: width, height: height },
  fullImageClose: { position: 'absolute', top: 50, right: 24, zIndex: 10, width: 44, height: 44, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 22, justifyContent: 'center', alignItems: 'center' }
});




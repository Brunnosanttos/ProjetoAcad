import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, Platform, Dimensions, Modal, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Dumbbell, 
  Activity, 
  Flame, 
  TrendingUp, 
  Scale, 
  Apple, 
  ArrowRight, 
  CheckCircle2, 
  Camera, 
  ImageIcon, 
  Eye, 
  X, 
  LogOut,
  LayoutGrid,
  Menu
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from '../config/api';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }: any) {
  const [user, setUser] = useState<any>(null);
  const [aluno, setAluno] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Photo states
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [showFullPhoto, setShowFullPhoto] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [photoTimestamp, setPhotoTimestamp] = useState(Date.now());

  const loadData = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      
      if (!userStr || !token) {
        setLoading(false);
        return;
      }

      const parsedUser = JSON.parse(userStr);
      setUser(parsedUser);
      
      // Load Aluno immediately from cache
      if (parsedUser.aluno?.id) {
        fetchAluno(parsedUser.aluno.id, token);
      }

      // Try to refresh user profile in background
      try {
        const resUser = await fetch(`${API_URL}/auth/profile`, {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });
        
        if (resUser.ok) {
          const freshUser = await resUser.json();
          if (freshUser && freshUser.id) {
            setUser(freshUser);
            setPhotoTimestamp(Date.now());
            await AsyncStorage.setItem('user', JSON.stringify(freshUser));
            if (freshUser.aluno?.id) fetchAluno(freshUser.aluno.id, token);
          }
        }
      } catch (e) {
        console.warn("Silent refresh failed:", e);
      }
    } catch (err) {
      console.error("Error in loadData:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const fetchAluno = async (id: number, token: string) => {
    try {
      const res = await fetch(`${API_URL}/alunos/${id}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data) setAluno(data);
      }
    } catch (err) {
      console.error("Error fetching aluno:", err);
    }
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão Negada', 'Precisamos de acesso às suas fotos para alterar o perfil.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        uploadImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error("Error picking image:", err);
    }
    setShowPhotoOptions(false);
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove(['token', 'user']);
      setShowMenu(false);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const uploadImage = async (uri: string) => {
    setIsUploading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const formData = new FormData();
      
      const filename = uri.split('/').pop() || 'photo.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image/jpeg`;

      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        formData.append('file', blob, filename);
      } else {
        formData.append('file', {
          uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''),
          name: filename,
          type,
        } as any);
      }

      const uploadRes = await fetch(`${API_URL}/uploads`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!uploadRes.ok) throw new Error('Falha no upload');

      const { url } = await uploadRes.json();
      
      const updateRes = await fetch(`${API_URL}/users/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar_url: url }),
      });

      if (updateRes.ok) {
        const updatedUser = { ...user, avatar_url: url };
        setUser(updatedUser);
        setPhotoTimestamp(Date.now());
        await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        Alert.alert('Sucesso', 'Foto de perfil atualizada!');
        loadData();
      }
    } catch (err) {
      console.error("Upload error:", err);
      Alert.alert('Erro', 'Não foi possível carregar a imagem.');
    } finally {
      setIsUploading(false);
    }
  };

  const allEvolucoes = [...(aluno?.evolucoes || []), ...(aluno?.avaliacoes_fisicas || [])]
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());

  const dieta = aluno?.dietas?.[0];
  const alimentos = dieta?.alimentos || [];
  
  const totalKcal = alimentos.reduce((s: number, a: any) => s + ((a.alimento.calorias * a.quantidade) / 100), 0);
  const totalProt = alimentos.reduce((s: number, a: any) => s + ((a.alimento.proteina * a.quantidade) / 100), 0);
  const totalCarb = alimentos.reduce((s: number, a: any) => s + ((a.alimento.carboidrato * a.quantidade) / 100), 0);
 
  const pesoAtual = allEvolucoes[allEvolucoes.length - 1]?.peso || aluno?.peso_atual;
  const bfAtual = allEvolucoes[allEvolucoes.length - 1]?.percentual_gordura ?? allEvolucoes[allEvolucoes.length - 1]?.medidas?.bf ?? aluno?.bf_atual;

  const avatarUrl = user?.avatar_url 
    ? `${user.avatar_url}?t=${photoTimestamp}`
    : `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}&backgroundColor=1e3a5f`;

  return (
    <View style={{ flex: 1, backgroundColor: '#020617' }}>
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <View style={styles.topBarIcon}><Dumbbell size={18} color="#fff" /></View>
          <Text style={styles.topBarTitle}>Área do <Text style={{ color: '#3b82f6' }}>Aluno</Text></Text>
        </View>
        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={() => setShowMenu(true)}>
          <View style={styles.menuIcon}>
            <View style={styles.menuLine} />
            <View style={[styles.menuLine, { width: 15 }]} />
            <View style={styles.menuLine} />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.profileSection}>
          <TouchableOpacity style={styles.avatarWrapper} onPress={() => setShowPhotoOptions(true)}>
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            <View style={styles.avatarOverlay}><Camera size={10} color="#fff" /></View>
            {isUploading && (
              <View style={[styles.avatar, styles.uploadingOverlay]}>
                <ActivityIndicator size="small" color="#fff" />
              </View>
            )}
          </TouchableOpacity>
          <View style={styles.profileInfo}>
            <Text style={styles.welcomeText}>Olá, {user?.name?.split(' ')[0]}! 👋</Text>
            <Text style={styles.personalText}>Seu personal: <Text style={styles.personalName}>{aluno?.personal?.user?.name || 'Bruno Santos da Silva'}</Text></Text>
          </View>
        </View>

        <View style={styles.focoBadge}>
          <CheckCircle2 size={16} color="#10b981" />
          <Text style={styles.focoBadgeText}>Foco total nos resultados!</Text>
        </View>

        <View style={styles.statsGrid}>
          {[
            { label: 'PESO ATUAL', value: pesoAtual ? `${pesoAtual} kg` : '78 kg', icon: Scale, color: '#3b82f6' },
            { label: 'GORDURA CORP.', value: bfAtual ? `${bfAtual}%` : '13%', icon: Activity, color: '#10b981' },
            { label: 'KCAL/DIA', value: totalKcal ? Math.round(totalKcal).toString() : '165', icon: Flame, color: '#f59e0b' },
            { label: 'AVALIAÇÕES', value: allEvolucoes.length.toString(), icon: TrendingUp, color: '#34d399' },
          ].map((s, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statLabel}>{s.label}</Text>
              <View style={styles.statBottom}>
                <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
                <View style={[styles.statIconCircle, { backgroundColor: s.color + '15' }]}><s.icon size={14} color={s.color} /></View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.actionSection}>
          <TouchableOpacity style={styles.mainActionCard} onPress={() => navigation.navigate('Treinos')}>
            <View style={styles.actionCardHeader}>
              <View style={styles.actionIconBox}><Dumbbell size={28} color="#fff" /></View>
              <View style={styles.actionBadge}><Text style={styles.actionBadgeText}>MEU TREINO</Text></View>
            </View>
            <Text style={styles.actionTitle}>Treinos do Personal</Text>
            <Text style={styles.actionDescription}>Veja os treinos montados pelo seu personal trainer.</Text>
            <TouchableOpacity style={[styles.whiteButtonInCard, { backgroundColor: '#3b82f6' }]} onPress={() => navigation.navigate('Treinos')}>
              <Text style={[styles.whiteButtonTextSmall, { color: '#fff' }]}>Ver Detalhes do Treino</Text>
              <ArrowRight size={16} color="#fff" />
            </TouchableOpacity>
          </TouchableOpacity>

          <View style={[styles.mainActionCard, { marginTop: 16 }]}>
            <View style={styles.actionCardHeader}>
              <View style={[styles.actionIconBox, { backgroundColor: '#10b981' }]}><Apple size={28} color="#fff" /></View>
              <View style={[styles.actionBadge, { backgroundColor: '#10b98115' }]}><Text style={[styles.actionBadgeText, { color: '#10b981' }]}>ALIMENTAÇÃO</Text></View>
            </View>
            <Text style={styles.actionTitle}>Plano Alimentar</Text>
            <View style={styles.macroRow}>
               <View style={styles.macroItem}>
                 <Text style={styles.macroLabel}>KCAL</Text>
                 <Text style={styles.macroValue}>{Math.round(totalKcal) || '165'}</Text>
               </View>
               <View style={styles.macroItem}>
                 <Text style={styles.macroLabel}>PROTEÍNA</Text>
                 <Text style={[styles.macroValue, { color: '#10b981' }]}>{Math.round(totalProt) || '31'}g</Text>
               </View>
               <View style={styles.macroItem}>
                 <Text style={styles.macroLabel}>CARBO</Text>
                 <Text style={[styles.macroValue, { color: '#3b82f6' }]}>{Math.round(totalCarb) || '—'}g</Text>
               </View>
            </View>
            <TouchableOpacity style={styles.whiteButtonInCard} onPress={() => navigation.navigate('Dieta')}>
              <Text style={styles.whiteButtonTextSmall}>Abrir Plano Alimentar</Text>
              <ArrowRight size={16} color="#020617" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.mainEvolutionCard}>
          <View style={styles.evolutionHeader}>
            <View style={styles.evolutionTitleRow}>
              <TrendingUp size={24} color="#10b981" />
              <View>
                <Text style={styles.evolutionTitle}>Minha</Text>
                <Text style={styles.evolutionTitle}>Evolução</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.historyLink} onPress={() => navigation.navigate('Evolução')}>
              <Text style={styles.historyLinkText}>Ver Histórico Completo</Text>
              <ArrowRight size={12} color="#3b82f6" />
            </TouchableOpacity>
          </View>
          <View style={styles.evolutionCardsStack}>
            <View style={styles.highEvoCard}>
              <Text style={styles.highEvoLabel}>PESO ATUAL</Text>
              <View style={styles.highEvoValueRow}>
                <Text style={styles.highEvoValue}>{pesoAtual || '78'}</Text>
                <Text style={styles.highEvoUnit}>kg</Text>
              </View>
              {allEvolucoes.length > 1 && (
                <Text style={[styles.highEvoDiff, { color: (pesoAtual - allEvolucoes[allEvolucoes.length - 2].peso) > 0 ? '#ef4444' : '#10b981' }]}>
                  {(pesoAtual - allEvolucoes[allEvolucoes.length - 2].peso) > 0 ? '↑' : '↓'}
                  {Math.abs(pesoAtual - allEvolucoes[allEvolucoes.length - 2].peso).toFixed(1)}kg desde a última avaliação
                </Text>
              )}
            </View>
            <View style={styles.highEvoCard}>
              <Text style={styles.highEvoLabel}>GORDURA CORP.</Text>
              <View style={styles.highEvoValueRow}>
                <Text style={[styles.highEvoValue, { color: '#10b981' }]}>{bfAtual || '13'}</Text>
                <Text style={styles.highEvoUnit}>%</Text>
              </View>
            </View>
            <View style={styles.highEvoCard}>
              <Text style={styles.highEvoLabel}>AVALIAÇÕES FEITAS</Text>
              <Text style={styles.highEvoValue}>{allEvolucoes.length || '3'}</Text>
              {allEvolucoes.length > 0 && (
                <Text style={styles.highEvoSubtitle}>Última: {new Date(allEvolucoes[allEvolucoes.length - 1].data).toLocaleDateString('pt-BR')}</Text>
              )}
            </View>
          </View>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Navigation Menu Modal */}
      <Modal visible={showMenu} transparent={false} animationType="slide" onRequestClose={() => setShowMenu(false)}>
        <View style={styles.menuModalContainer}>
          <View style={styles.menuHeader}>
            <View style={styles.topBarLeft}>
              <View style={styles.topBarIcon}><Dumbbell size={18} color="#fff" /></View>
              <Text style={styles.topBarTitle}>Área do <Text style={{ color: '#3b82f6' }}>Aluno</Text></Text>
            </View>
            <TouchableOpacity onPress={() => setShowMenu(false)}>
              <X size={28} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.menuContent}>
            <TouchableOpacity style={[styles.menuItem, styles.activeMenuItem]} onPress={() => setShowMenu(false)}>
              <LayoutGrid size={22} color="#fff" />
              <Text style={styles.menuItemText}>Início</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => { setShowMenu(false); navigation.navigate('Treinos'); }}>
              <Dumbbell size={22} color="#64748b" />
              <Text style={styles.menuItemTextInactive}>Meu Treino</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => { setShowMenu(false); navigation.navigate('Dieta'); }}>
              <Apple size={22} color="#64748b" />
              <Text style={styles.menuItemTextInactive}>Minha Dieta</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => { setShowMenu(false); navigation.navigate('Evolução'); }}>
              <TrendingUp size={22} color="#64748b" />
              <Text style={styles.menuItemTextInactive}>Evolução</Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <LogOut size={22} color="#ef4444" />
              <Text style={styles.logoutText}>Sair da Conta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modals from before remain the same */}
      <Modal visible={showPhotoOptions} transparent={true} animationType="fade" onRequestClose={() => setShowPhotoOptions(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowPhotoOptions(false)}>
          <View style={styles.optionsCard}>
             <Text style={styles.optionsTitle}>Sua Foto de Perfil</Text>
             <TouchableOpacity style={styles.optionBtn} onPress={() => { setShowPhotoOptions(false); setShowFullPhoto(true); }}>
                <Eye size={20} color="#60a5fa" /><Text style={styles.optionText}>Visualizar Foto</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.optionBtn} onPress={handlePickImage}>
                <ImageIcon size={20} color="#10b981" /><Text style={styles.optionText}>Alterar Foto</Text>
             </TouchableOpacity>
             <TouchableOpacity style={[styles.optionBtn, styles.cancelBtn]} onPress={() => setShowPhotoOptions(false)}>
                <Text style={styles.cancelText}>Cancelar</Text>
             </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={showFullPhoto} transparent={false} animationType="slide" onRequestClose={() => setShowFullPhoto(false)}>
        <View style={styles.fullPhotoContainer}>
           <TouchableOpacity style={styles.fullPhotoClose} onPress={() => setShowFullPhoto(false)}><X size={32} color="#fff" /></TouchableOpacity>
           <Image source={{ uri: avatarUrl }} style={styles.fullPhoto} resizeMode="contain" />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },
  topBar: { 
    height: 70, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    backgroundColor: '#020617',
    borderBottomWidth: 1, 
    borderBottomColor: '#1e293b50' 
  },
  topBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  topBarIcon: { width: 36, height: 36, backgroundColor: '#3b82f6', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  topBarTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  menuIcon: { gap: 4, alignItems: 'flex-end' },
  menuLine: { width: 22, height: 2, backgroundColor: '#fff', borderRadius: 1 },

  profileSection: { paddingHorizontal: 24, paddingTop: 32, flexDirection: 'row', alignItems: 'center', gap: 20 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 80, height: 80, borderRadius: 24, borderWidth: 2, borderColor: '#1e293b' },
  avatarOverlay: { position: 'absolute', bottom: -4, right: -4, width: 24, height: 24, backgroundColor: '#3b82f6', borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#020617' },
  uploadingOverlay: { position: 'absolute', top: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  profileInfo: { flex: 1 },
  welcomeText: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  personalText: { fontSize: 14, color: '#64748b', marginTop: 4 },
  personalName: { color: '#3b82f6', fontWeight: '600' },

  focoBadge: { 
    marginHorizontal: 24, 
    marginTop: 24, 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10, 
    backgroundColor: '#0f172a', 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: 16, 
    borderWidth: 1, 
    borderColor: '#10b98130' 
  },
  focoBadgeText: { color: '#10b981', fontSize: 14, fontWeight: '600' },

  whiteButton: { 
    marginHorizontal: 24, 
    marginTop: 24, 
    backgroundColor: '#fff', 
    height: 64, 
    borderRadius: 16, 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5
  },
  whiteButtonText: { color: '#020617', fontSize: 18, fontWeight: 'bold' },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 24, marginTop: 32 },
  statCard: { 
    width: (width - 60) / 2, 
    backgroundColor: '#0f172a', 
    borderRadius: 24, 
    padding: 18, 
    borderWidth: 1, 
    borderColor: '#1e293b' 
  },
  statLabel: { color: '#64748b', fontSize: 11, fontWeight: '600', marginBottom: 12 },
  statBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  statValue: { fontSize: 24, fontWeight: 'bold' },
  statIconCircle: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },

  actionSection: { paddingHorizontal: 24, marginTop: 32 },
  mainActionCard: { 
    backgroundColor: '#0f172a', 
    borderRadius: 32, 
    padding: 24, 
    borderWidth: 1, 
    borderColor: '#1e293b' 
  },
  actionCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  actionIconBox: { width: 64, height: 64, backgroundColor: '#3b82f6', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  actionBadge: { backgroundColor: '#3b82f615', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  actionBadgeText: { color: '#3b82f6', fontSize: 10, fontWeight: '900' },
  actionTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  actionDescription: { color: '#64748b', fontSize: 14, lineHeight: 20 },
  actionFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24 },
  actionLink: { color: '#3b82f6', fontWeight: '700', fontSize: 15 },

  macroRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 24, marginBottom: 24 },
  macroItem: { alignItems: 'center' },
  macroLabel: { color: '#475569', fontSize: 10, fontWeight: '900', letterSpacing: 1, marginBottom: 4 },
  macroValue: { color: '#fff', fontSize: 20, fontWeight: 'bold' },

  whiteButtonInCard: { 
    backgroundColor: '#fff', 
    height: 54, 
    borderRadius: 12, 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    gap: 8,
    marginTop: 8
  },
  whiteButtonTextSmall: { color: '#020617', fontSize: 16, fontWeight: 'bold' },

  mainEvolutionCard: { 
    marginHorizontal: 12, 
    marginTop: 32, 
    backgroundColor: '#0f172a80', 
    borderRadius: 48, 
    padding: 32, 
    borderWidth: 1, 
    borderColor: '#1e293b' 
  },
  evolutionHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 40 
  },
  evolutionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  evolutionTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold', lineHeight: 26 },
  historyLink: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  historyLinkText: { color: '#3b82f6', fontSize: 12, fontWeight: 'bold' },
  
  evolutionCardsStack: { gap: 16 },
  highEvoCard: { 
    backgroundColor: '#1e293b40', 
    borderRadius: 24, 
    padding: 22, 
    borderWidth: 1, 
    borderColor: '#ffffff05' 
  },
  highEvoLabel: { color: '#475569', fontSize: 12, fontWeight: '900', letterSpacing: 1.2, marginBottom: 12 },
  highEvoValueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  highEvoValue: { color: '#fff', fontSize: 40, fontWeight: '900' },
  highEvoUnit: { color: '#475569', fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  highEvoDiff: { fontSize: 14, fontWeight: 'bold', marginTop: 12 },
  highEvoSubtitle: { color: '#475569', fontSize: 14, fontWeight: '600', marginTop: 8 },
  miniAvatar: { width: 32, height: 32, borderRadius: 10 },
  miniName: { color: '#fff', fontSize: 14, fontWeight: '600' },

  menuModalContainer: { flex: 1, backgroundColor: '#020617', paddingTop: Platform.OS === 'ios' ? 50 : 20 },
  menuHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    height: 70,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b50'
  },
  menuContent: { padding: 24, gap: 12 },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 16, 
    padding: 20, 
    borderRadius: 20, 
    backgroundColor: '#0f172a' 
  },
  activeMenuItem: { backgroundColor: '#3b82f6' },
  menuItemText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  menuItemTextInactive: { color: '#64748b', fontSize: 18, fontWeight: '600' },
  logoutButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 16, 
    padding: 20, 
    borderRadius: 20, 
    backgroundColor: '#ef444410',
    marginTop: 'auto'
  },
  logoutText: { color: '#ef4444', fontSize: 18, fontWeight: 'bold' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  optionsCard: { width: '100%', backgroundColor: '#0f172a', borderRadius: 32, padding: 24, borderWidth: 1, borderColor: '#1e293b' },
  optionsTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  optionBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#1e293b50' },
  optionText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  cancelBtn: { borderBottomWidth: 0, marginTop: 8, justifyContent: 'center' },
  cancelText: { color: '#ef4444', fontWeight: 'bold' },
  fullPhotoContainer: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  fullPhoto: { width: width, height: height },
  fullPhotoClose: { position: 'absolute', top: 50, right: 24, zIndex: 10, width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 22, justifyContent: 'center', alignItems: 'center' }
});



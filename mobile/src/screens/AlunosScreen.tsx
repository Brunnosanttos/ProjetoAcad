import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  ActivityIndicator, Modal, Image, Linking, Share, Alert,
  Platform, KeyboardAvoidingView, FlatList
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Users, Plus, Search, ChevronRight, X, Scale, Activity,
  Target, Check, Copy, MessageSquare, ArrowLeft, RefreshCw
} from 'lucide-react-native';
import { API_URL } from '../config/api';

const OBJETIVOS = ['Hipertrofia', 'Emagrecimento', 'Performance', 'Força', 'Saúde e Qualidade de Vida'];

function objetivoStyle(obj: string) {
  if (!obj) return { color: '#64748b', bg: '#ffffff08', border: '#ffffff10' };
  const o = obj.toLowerCase();
  if (o.includes('hiper'))   return { color: '#60a5fa', bg: '#3b82f610', border: '#3b82f625' };
  if (o.includes('emagrec') || o.includes('perda')) return { color: '#34d399', bg: '#10b98110', border: '#10b98125' };
  if (o.includes('perform') || o.includes('força')) return { color: '#fb923c', bg: '#f9731610', border: '#f9731625' };
  return { color: '#94a3b8', bg: '#ffffff08', border: '#ffffff15' };
}

export default function AlunosScreen({ navigation }: any) {
  const [alunos, setAlunos]         = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [modalOpen, setModalOpen]   = useState(false);
  const [saving, setSaving]         = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [nome, setNome]             = useState('');
  const [objetivo, setObjetivo]     = useState('');
  const [token, setToken]           = useState('');

  useEffect(() => { init(); }, []);

  const init = async () => {
    const t = await AsyncStorage.getItem('token') || '';
    setToken(t);
    loadAlunos(t);
  };

  const loadAlunos = async (t: string) => {
    setLoading(true);
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr || '{}');
      const personalId = user.personal?.id;
      const res = await fetch(`${API_URL}/alunos?personal_id=${personalId}`, {
        headers: { Authorization: `Bearer ${t}` }
      });
      if (res.ok) setAlunos(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleCreateInvite = async () => {
    if (!nome.trim()) { Alert.alert('Erro', 'Informe o nome do aluno.'); return; }
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/invites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ student_name: nome.trim(), objetivo })
      });
      const data = await res.json();
      if (res.ok && data.invite_link) {
        setInviteLink(data.invite_link);
      } else {
        Alert.alert('Erro', data.message || 'Não foi possível gerar o convite.');
      }
    } catch { Alert.alert('Erro', 'Erro de conexão.'); }
    finally { setSaving(false); }
  };

  const handleResendInvite = async (alunoId: string, alunoNome: string) => {
    try {
      const res = await fetch(`${API_URL}/alunos/${alunoId}/reenviar-convite`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Convite Reenviado!', 'O link foi enviado por e-mail.', [
          { text: 'Compartilhar Link', onPress: () => shareLink(data.activationLink, alunoNome) },
          { text: 'OK' }
        ]);
      } else {
        Alert.alert('Erro', data.message || 'Não foi possível reenviar.');
      }
    } catch { Alert.alert('Erro', 'Erro de conexão.'); }
  };

  const shareLink = async (link: string, name: string) => {
    try {
      await Share.share({
        message: `Olá ${name}! Aqui está seu link de acesso ao FitPro:\n\n${link}`,
        url: link,
      });
    } catch (e) { console.error(e); }
  };

  const shareWhatsApp = (link: string) => {
    const msg = encodeURIComponent(
      `Olá ${nome}! Aqui está seu link de acesso para o FitPro. Basta entrar e escolher seu e-mail e senha: ${link}`
    );
    Linking.openURL(`whatsapp://send?text=${msg}`).catch(() =>
      Linking.openURL(`https://wa.me/?text=${msg}`)
    );
  };

  const closeModal = () => {
    setModalOpen(false);
    setInviteLink('');
    setNome('');
    setObjetivo('');
    loadAlunos(token);
  };

  const filtered = alunos.filter(a =>
    a.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.objetivo?.toLowerCase().includes(search.toLowerCase())
  );

  const renderAluno = ({ item: aluno }: { item: any }) => {
    const isPending = aluno.user?.status === 'pendente';
    const latestAv  = aluno.avaliacoes_fisicas?.[0];
    const latestEv  = aluno.evolucoes?.[0];
    const peso = latestAv?.peso || latestEv?.peso || aluno.peso_atual;
    const bf   = latestAv?.percentual_gordura || latestEv?.medidas?.bf || aluno.bf_atual;
    const obj  = objetivoStyle(aluno.objetivo);
    const avatarUri = aluno.user?.avatar_url ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(aluno.user?.name || 'A')}&backgroundColor=1e3a5f`;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.75}
        onPress={() => navigation.navigate('AlunoDetail', { alunoId: aluno.id })}
      >
        {/* Avatar + Name */}
        <View style={styles.cardTop}>
          <Image source={{ uri: avatarUri }} style={styles.avatar} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.alunoName} numberOfLines={1}>{aluno.user?.name}</Text>
            <Text style={styles.alunoEmail} numberOfLines={1}>{aluno.user?.email}</Text>
          </View>
        </View>

        {/* Badges */}
        <View style={styles.badgeRow}>
          {isPending ? (
            <View style={styles.badgePending}>
              <Text style={styles.badgePendingText}>● Pendente</Text>
            </View>
          ) : (
            <View style={styles.badgeAtivo}>
              <Text style={styles.badgeAtivoText}>● Ativo</Text>
            </View>
          )}
          {aluno.objetivo ? (
            <View style={[styles.badgeObj, { backgroundColor: obj.bg, borderColor: obj.border }]}>
              <Target size={10} color={obj.color} />
              <Text style={[styles.badgeObjText, { color: obj.color }]}>{aluno.objetivo}</Text>
            </View>
          ) : null}
        </View>

        {/* Metrics */}
        <View style={styles.metricsRow}>
          <View style={styles.metricBox}>
            <View style={styles.metricLabel}>
              <Scale size={10} color="#475569" />
              <Text style={styles.metricLabelText}>PESO</Text>
            </View>
            <Text style={styles.metricValue}>{peso ? `${peso} kg` : '—'}</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricBox}>
            <View style={styles.metricLabel}>
              <Activity size={10} color="#475569" />
              <Text style={styles.metricLabelText}>BF</Text>
            </View>
            <Text style={[styles.metricValue, { color: '#10b981' }]}>{bf ? `${bf}%` : '—'}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.cardFooter}>
          {isPending ? (
            <TouchableOpacity onPress={() => handleResendInvite(aluno.id, aluno.user?.name)}>
              <Text style={styles.resendText}>Reenviar Convite</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.verPerfilText}>Ver perfil completo</Text>
          )}
          <ChevronRight size={16} color="#334155" />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={20} color="#94a3b8" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Meus Alunos</Text>
          <Text style={styles.headerSub}>
            {loading ? '...' : `${alunos.length} aluno${alunos.length !== 1 ? 's' : ''} cadastrado${alunos.length !== 1 ? 's' : ''}`}
          </Text>
        </View>
        <TouchableOpacity onPress={() => loadAlunos(token)} style={styles.refreshButton}>
          <RefreshCw size={18} color="#64748b" />
        </TouchableOpacity>
      </View>

      {/* Novo Aluno Button */}
      <View style={styles.topActions}>
        <TouchableOpacity onPress={() => setModalOpen(true)} activeOpacity={0.85}>
          <LinearGradient colors={['#3b82f6', '#2563eb']} style={styles.newButton} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Plus size={18} color="#fff" />
            <Text style={styles.newButtonText}>Novo Aluno</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchWrapper}>
        <Search size={16} color="#475569" style={{ marginRight: 10 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nome, e-mail ou objetivo..."
          placeholderTextColor="#334155"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <X size={16} color="#475569" />
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Users size={56} color="#1e293b" />
          <Text style={styles.emptyTitle}>Nenhum aluno encontrado</Text>
          <Text style={styles.emptySub}>
            {search ? 'Tente outro termo de busca.' : 'Toque em "Novo Aluno" para cadastrar.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={renderAluno}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Modal Novo Aluno */}
      <Modal visible={modalOpen} animationType="slide" transparent onRequestClose={closeModal}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalBg}>
          <View style={styles.modalSheet}>
            {inviteLink ? (
              /* Success screen */
              <View style={styles.successContent}>
                <View style={styles.checkCircleBig}>
                  <Check size={36} color="#3b82f6" />
                </View>
                <Text style={styles.successTitle}>Convite Pronto!</Text>
                <Text style={styles.successSub}>
                  Envie o link abaixo para <Text style={{ color: '#f1f5f9', fontWeight: '700' }}>{nome}</Text>. Ao entrar, ele escolherá o próprio e-mail e senha.
                </Text>

                <View style={styles.linkBox}>
                  <Text style={styles.linkBoxLabel}>LINK DE ACESSO ÚNICO</Text>
                  <View style={styles.linkRow}>
                    <Text style={styles.linkText} numberOfLines={2}>{inviteLink}</Text>
                    <TouchableOpacity
                      style={styles.copyButton}
                      onPress={() => shareLink(inviteLink, nome)}
                    >
                      <Copy size={18} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity style={styles.whatsappButton} onPress={() => shareWhatsApp(inviteLink)}>
                  <MessageSquare size={20} color="#fff" />
                  <Text style={styles.whatsappText}>Mandar por WhatsApp</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.doneButton} onPress={closeModal}>
                  <Text style={styles.doneText}>Concluir</Text>
                </TouchableOpacity>
              </View>
            ) : (
              /* Form */
              <>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>Cadastrar Novo Aluno</Text>
                    <Text style={styles.modalSub}>O aluno receberá um link de ativação por e-mail.</Text>
                  </View>
                  <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
                    <X size={20} color="#64748b" />
                  </TouchableOpacity>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Nome do Aluno</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex: Carlos Silva"
                    placeholderTextColor="#334155"
                    value={nome}
                    onChangeText={setNome}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Objetivo</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.objetivosScroll}>
                    {OBJETIVOS.map(o => (
                      <TouchableOpacity
                        key={o}
                        style={[styles.objetivoChip, objetivo === o && styles.objetivoChipActive]}
                        onPress={() => setObjetivo(objetivo === o ? '' : o)}
                      >
                        <Text style={[styles.objetivoChipText, objetivo === o && styles.objetivoChipTextActive]}>{o}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.formActions}>
                  <TouchableOpacity style={styles.cancelButton} onPress={closeModal}>
                    <Text style={styles.cancelText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.submitButton, saving && { opacity: 0.6 }]}
                    onPress={handleCreateInvite}
                    disabled={saving}
                  >
                    {saving
                      ? <ActivityIndicator size="small" color="#fff" />
                      : <Text style={styles.submitText}>Gerar Convite</Text>
                    }
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff08',
  },
  backButton: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#1e293b' },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#f1f5f9' },
  headerSub: { fontSize: 13, color: '#475569', marginTop: 2 },
  refreshButton: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#1e293b' },

  topActions: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  newButton: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 13, borderRadius: 14, alignSelf: 'flex-start' },
  newButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 16,
  },
  searchInput: { flex: 1, color: '#f1f5f9', fontSize: 14 },

  listContent: { paddingHorizontal: 20, paddingBottom: 40 },

  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingBottom: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#334155' },
  emptySub: { fontSize: 13, color: '#1e293b', textAlign: 'center' },

  // Card
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
    gap: 14,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 52, height: 52, borderRadius: 14, borderWidth: 1, borderColor: '#ffffff10', backgroundColor: '#1e293b' },
  alunoName: { fontSize: 15, fontWeight: '700', color: '#f1f5f9' },
  alunoEmail: { fontSize: 12, color: '#475569', marginTop: 2 },

  badgeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  badgeAtivo: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#10b98110', borderWidth: 1, borderColor: '#10b98125', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeAtivoText: { color: '#34d399', fontSize: 11, fontWeight: '700' },
  badgePending: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f59e0b10', borderWidth: 1, borderColor: '#f59e0b25', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgePendingText: { color: '#fbbf24', fontSize: 11, fontWeight: '700' },
  badgeObj: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeObjText: { fontSize: 11, fontWeight: '600' },

  metricsRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#ffffff08', paddingTop: 12 },
  metricBox: { flex: 1, alignItems: 'center', gap: 4 },
  metricDivider: { width: 1, backgroundColor: '#ffffff08' },
  metricLabel: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metricLabelText: { fontSize: 10, color: '#475569', fontWeight: '700', letterSpacing: 0.5 },
  metricValue: { fontSize: 14, fontWeight: '700', color: '#e2e8f0' },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  verPerfilText: { fontSize: 11, color: '#334155' },
  resendText: { fontSize: 11, fontWeight: '700', color: '#f59e0b', textDecorationLine: 'underline' },

  // Modal
  modalBg: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#000000aa' },
  modalSheet: {
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: '#1e293b',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: 20, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#ffffff08', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#f1f5f9' },
  modalSub: { fontSize: 12, color: '#475569', marginTop: 4 },
  modalClose: { padding: 4 },

  formGroup: { marginBottom: 18 },
  label: { fontSize: 13, fontWeight: '600', color: '#94a3b8', marginBottom: 8 },
  input: { backgroundColor: '#020617', borderWidth: 1, borderColor: '#1e293b', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, color: '#f1f5f9', fontSize: 15 },

  objetivosScroll: { marginLeft: -2 },
  objetivoChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#ffffff05', marginRight: 8 },
  objetivoChipActive: { backgroundColor: '#3b82f620', borderColor: '#3b82f650' },
  objetivoChipText: { color: '#64748b', fontSize: 13, fontWeight: '600' },
  objetivoChipTextActive: { color: '#3b82f6' },

  formActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelButton: { flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: '#1e293b', alignItems: 'center' },
  cancelText: { color: '#64748b', fontWeight: '600', fontSize: 15 },
  submitButton: { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: '#3b82f6', alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  // Success
  successContent: { paddingTop: 28, paddingBottom: Platform.OS === 'ios' ? 20 : 4, gap: 16, alignItems: 'center' },
  checkCircleBig: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#3b82f610', borderWidth: 1, borderColor: '#3b82f625', justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  successTitle: { fontSize: 24, fontWeight: '900', color: '#f1f5f9' },
  successSub: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 22 },

  linkBox: { width: '100%', backgroundColor: '#020617', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#1e293b' },
  linkBoxLabel: { fontSize: 10, color: '#475569', fontWeight: '700', letterSpacing: 1.2, marginBottom: 10 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  linkText: { flex: 1, color: '#3b82f6', fontSize: 12, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  copyButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#3b82f6', justifyContent: 'center', alignItems: 'center' },

  whatsappButton: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#25D366', borderRadius: 16, paddingVertical: 16, paddingHorizontal: 24, width: '100%', justifyContent: 'center' },
  whatsappText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  doneButton: { width: '100%', paddingVertical: 14, borderRadius: 16, backgroundColor: '#1e293b', alignItems: 'center' },
  doneText: { color: '#94a3b8', fontWeight: '600', fontSize: 15 },
});

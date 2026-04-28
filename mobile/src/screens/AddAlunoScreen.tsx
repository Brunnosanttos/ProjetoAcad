import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserPlus, ArrowLeft, Mail, Lock, User, Target, Scale, Activity } from 'lucide-react-native';
import { API_URL } from '../config/api';

export default function AddAlunoScreen({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    objetivo: '',
    peso_atual: '',
    bf_atual: ''
  });

  const handleCreate = async () => {
    if (!form.name || !form.email || !form.password) {
      Alert.alert('Erro', 'Por favor, preencha os campos obrigatórios (Nome, E-mail e Senha).');
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_URL}/alunos`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          objetivo: form.objetivo,
          peso_atual: Number(form.peso_atual) || 0,
          bf_atual: Number(form.bf_atual) || 0
        })
      });

      if (res.ok) {
        Alert.alert('Sucesso', 'Aluno cadastrado com sucesso!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        const data = await res.json();
        Alert.alert('Erro', data.message || 'Falha ao cadastrar aluno.');
      }
    } catch (err) {
      Alert.alert('Erro', 'Falha de conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Novo Aluno</Text>
        <Text style={styles.subtitle}>Cadastre um novo aluno na sua base</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <Text style={styles.label}>DADOS DE ACESSO</Text>
          <View style={styles.inputGroup}>
            <User size={18} color="#64748b" style={styles.inputIcon} />
            <TextInput 
              style={styles.input} 
              placeholder="Nome Completo" 
              placeholderTextColor="#64748b"
              value={form.name}
              onChangeText={v => setForm({...form, name: v})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Mail size={18} color="#64748b" style={styles.inputIcon} />
            <TextInput 
              style={styles.input} 
              placeholder="E-mail" 
              placeholderTextColor="#64748b"
              autoCapitalize="none"
              keyboardType="email-address"
              value={form.email}
              onChangeText={v => setForm({...form, email: v})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Lock size={18} color="#64748b" style={styles.inputIcon} />
            <TextInput 
              style={styles.input} 
              placeholder="Senha Inicial" 
              placeholderTextColor="#64748b"
              secureTextEntry
              value={form.password}
              onChangeText={v => setForm({...form, password: v})}
            />
          </View>

          <Text style={styles.label}>DADOS FÍSICOS & OBJETIVO</Text>
          <View style={styles.inputGroup}>
            <Target size={18} color="#64748b" style={styles.inputIcon} />
            <TextInput 
              style={styles.input} 
              placeholder="Objetivo (ex: Hipertrofia)" 
              placeholderTextColor="#64748b"
              value={form.objetivo}
              onChangeText={v => setForm({...form, objetivo: v})}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Scale size={18} color="#64748b" style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="Peso (kg)" 
                placeholderTextColor="#64748b"
                keyboardType="numeric"
                value={form.peso_atual}
                onChangeText={v => setForm({...form, peso_atual: v})}
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 12 }]}>
              <Activity size={18} color="#64748b" style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="BF (%)" 
                placeholderTextColor="#64748b"
                keyboardType="numeric"
                value={form.bf_atual}
                onChangeText={v => setForm({...form, bf_atual: v})}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleCreate} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : (
              <>
                <UserPlus size={20} color="#fff" />
                <Text style={styles.submitBtnText}>Cadastrar Aluno</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  header: { padding: 24, paddingTop: Platform.OS === 'ios' ? 60 : 40, backgroundColor: '#0f172a' },
  backBtn: { marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '900', color: '#fff' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  content: { flex: 1, padding: 24 },
  form: { gap: 16 },
  label: { color: '#3b82f6', fontSize: 11, fontWeight: '900', marginTop: 12, letterSpacing: 1 },
  inputGroup: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#0f172a', 
    borderRadius: 16, 
    borderWidth: 1, 
    borderColor: '#1e293b',
    paddingHorizontal: 16
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, height: 56, color: '#fff', fontSize: 15 },
  row: { flexDirection: 'row' },
  submitBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10, 
    backgroundColor: '#3b82f6', 
    height: 56, 
    borderRadius: 16, 
    marginTop: 24 
  },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

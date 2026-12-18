import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform, 
  ScrollView 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Dumbbell, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react-native';

import { API_URL } from '../config/api';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json();

      if (res.ok) {
        await AsyncStorage.setItem('token', data.access_token);
        await AsyncStorage.setItem('user', JSON.stringify(data.user));
        
        if (data.user.type === 'PERSONAL') {
          navigation.replace('PersonalDashboard');
        } else {
          navigation.replace('MainTabs');
        }
      } else {
        setError(data.message || 'E-mail ou senha incorretos.');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Erro de Conexão', 'Não foi possível conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* Background Glows */}
      <View style={[styles.glow, { top: -100, left: -100, backgroundColor: 'rgba(59, 130, 246, 0.15)' }]} />
      <View style={[styles.glow, { bottom: -100, right: -100, backgroundColor: 'rgba(16, 185, 129, 0.1)' }]} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <LinearGradient
            colors={['#3b82f6', '#10b981']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconContainer}
          >
            <Dumbbell color="#fff" size={30} />
          </LinearGradient>
          
          <View style={styles.logoRow}>
            <Text style={styles.logoText}>Fit</Text>
            <Text style={[styles.logoText, { color: '#3b82f6' }]}>Pro</Text>
          </View>
          
          <Text style={styles.welcomeTitle}>Bem-vindo de volta</Text>
          <Text style={styles.subtitle}>Entre na plataforma de elite para Personal Trainers.</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>E-mail</Text>
            <View style={styles.inputWrapper}>
              <Mail color="#475569" size={20} style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="personal@elite.com.br" 
                placeholderTextColor="#334155"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Senha</Text>
              <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                <Text style={styles.forgotText}>Esqueceu?</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputWrapper}>
              <Lock color="#475569" size={20} style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="••••••••" 
                placeholderTextColor="#334155"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff color="#475569" size={20} /> : <Eye color="#475569" size={20} />}
              </TouchableOpacity>
            </View>
          </View>
          
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          
          <TouchableOpacity 
            style={styles.button} 
            onPress={handleLogin} 
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#3b82f6', '#2563eb']}
              style={styles.gradientButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.buttonText}>Entrar no Painel</Text>
                  <ArrowRight color="#fff" size={20} style={{ marginLeft: 8 }} />
                </View>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Não tem conta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.footerLink}>Criar conta grátis</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.divider} />
          </View>
          
          <Text style={styles.noteText}>
            Aluno? Faça login acima com o e-mail que seu personal cadastrou para você.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.5,
  },
  scrollContent: { padding: 24, paddingTop: Platform.OS === 'ios' ? 80 : 60, flexGrow: 1 },
  header: { alignItems: 'flex-start', marginBottom: 40 },
  iconContainer: { 
    width: 56, 
    height: 56, 
    borderRadius: 14, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
      },
      android: {
        elevation: 10,
      }
    })
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 32 },
  logoText: { fontSize: 32, fontWeight: '900', color: '#fff', letterSpacing: -1 },
  welcomeTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  subtitle: { color: '#94a3b8', fontSize: 16, lineHeight: 24 },
  
  errorContainer: { 
    backgroundColor: 'rgba(239, 68, 68, 0.1)', 
    padding: 12, 
    borderRadius: 12, 
    marginBottom: 16, 
    borderWidth: 1, 
    borderColor: 'rgba(239, 68, 68, 0.2)' 
  },
  errorText: { color: '#ef4444', fontSize: 14, fontWeight: '600', textAlign: 'center' },

  form: { width: '100%' },
  inputGroup: { marginBottom: 20 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { color: '#cbd5e1', fontSize: 14, fontWeight: '500' },
  forgotText: { color: '#3b82f6', fontSize: 14, fontWeight: '500' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, color: '#fff', fontSize: 16 },
  button: { marginTop: 12, borderRadius: 12, overflow: 'hidden', elevation: 5 },
  gradientButton: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  buttonContent: { flexDirection: 'row', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: '#94a3b8', fontSize: 14 },
  footerLink: { color: '#3b82f6', fontSize: 14, fontWeight: 'bold' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  divider: { flex: 1, height: 1, backgroundColor: '#1e293b' },
  dividerText: { color: '#475569', marginHorizontal: 12, fontSize: 12 },
  noteText: { color: '#475569', fontSize: 12, textAlign: 'center', lineHeight: 18, marginBottom: 20 }
});

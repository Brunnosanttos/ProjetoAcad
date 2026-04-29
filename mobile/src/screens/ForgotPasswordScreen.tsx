import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView,
  Platform, Keyboard
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Dumbbell, Mail, Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import { API_URL } from '../config/api';

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'request' | 'reset'>('request');

  const handleRequestCode = async () => {
    if (!email) {
      Alert.alert('Erro', 'Preencha o e-mail.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, isMobile: true }),
      });

      if (res.ok) {
        setStep('reset');
      } else {
        const data = await res.json();
        Alert.alert('Erro', data.message || 'Erro ao solicitar código.');
      }
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!code || !password || !confirmPassword) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erro', 'As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, password }),
      });

      const responseData = await res.json();
      setLoading(false);

      if (res.ok) {
        Keyboard.dismiss();
        Alert.alert('Sucesso', 'Senha alterada com sucesso!');
        navigation.replace('Login');
      } else {
        Alert.alert('Erro', responseData.message || 'Código inválido ou expirado.');
      }
    } catch (e) {
      setLoading(false);
      Alert.alert('Erro', 'Erro ao redefinir senha.');
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft color="#94a3b8" size={24} />
        </TouchableOpacity>

        <View style={styles.header}>
          <LinearGradient
            colors={['#3b82f6', '#10b981']}
            style={styles.iconContainer}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Dumbbell color="#fff" size={32} />
          </LinearGradient>
          <Text style={styles.title}>Recuperar Senha</Text>
          <Text style={styles.subtitle}>
            {step === 'request' 
              ? 'Insira seu e-mail para receber um código de verificação.' 
              : `Insira o código enviado para ${email} e sua nova senha.`}
          </Text>
        </View>

        {step === 'request' ? (
          <View style={styles.form}>
            <View style={styles.inputWrapper}>
              <Mail color="#475569" size={20} style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="E-mail de cadastro" 
                placeholderTextColor="#334155"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <TouchableOpacity 
              style={styles.button} 
              onPress={handleRequestCode}
              disabled={loading}
            >
              <LinearGradient
                colors={['#3b82f6', '#2563eb']}
                style={styles.gradientButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Enviar Código</Text>}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.form}>
            <TextInput 
              style={styles.codeInput} 
              placeholder="000000" 
              placeholderTextColor="#1e293b"
              keyboardType="number-pad"
              maxLength={6}
              value={code}
              onChangeText={setCode}
            />

            <View style={styles.inputWrapper}>
              <Lock color="#475569" size={20} style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="Nova Senha" 
                placeholderTextColor="#334155"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff color="#475569" size={20} /> : <Eye color="#475569" size={20} />}
              </TouchableOpacity>
            </View>

            <View style={styles.inputWrapper}>
              <Lock color="#475569" size={20} style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="Confirmar Nova Senha" 
                placeholderTextColor="#334155"
                secureTextEntry={!showPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>
            
            <TouchableOpacity 
              style={styles.button} 
              onPress={handleResetPassword}
              disabled={loading}
            >
              <LinearGradient
                colors={['#3b82f6', '#2563eb']}
                style={styles.gradientButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Redefinir Senha</Text>}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  scrollContent: { padding: 24, paddingTop: Platform.OS === 'ios' ? 60 : 40, flexGrow: 1 },
  backButton: { marginBottom: 24 },
  header: { alignItems: 'center', marginBottom: 40 },
  iconContainer: { 
    width: 64, 
    height: 64, 
    borderRadius: 16, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  subtitle: { color: '#94a3b8', fontSize: 16, textAlign: 'center' },
  form: { gap: 16 },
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
  button: { borderRadius: 12, overflow: 'hidden', marginTop: 12 },
  gradientButton: { padding: 18, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  codeInput: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 20,
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 8,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 8,
  },
});

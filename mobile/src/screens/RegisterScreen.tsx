import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Dumbbell, Mail, Lock, User, ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import { API_URL } from '../config/api';

export default function RegisterScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'register' | 'verify'>('register');
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erro', 'As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, type: 'PERSONAL' }),
      });

      const data = await res.json();

      if (res.ok) {
        setStep('verify');
      } else {
        Alert.alert('Erro', data.message || 'Erro ao criar conta.');
      }
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (code.length < 6) return;

    setVerifying(true);
    try {
      const res = await fetch(`${API_URL}/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (res.ok) {
        Alert.alert('Sucesso', 'E-mail verificado com sucesso!', [
          { text: 'OK', onPress: () => navigation.navigate('Login') }
        ]);
      } else {
        Alert.alert('Erro', data.message || 'Código inválido.');
      }
    } catch (e) {
      Alert.alert('Erro', 'Erro ao verificar código.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResendCode = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/resend-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        Alert.alert('Sucesso', 'Novo código enviado!');
      }
    } catch (e) {
      Alert.alert('Erro', 'Erro ao reenviar código.');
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
          <Text style={styles.title}>{step === 'register' ? 'Criar Conta' : 'Verifique seu E-mail'}</Text>
          <Text style={styles.subtitle}>
            {step === 'register' 
              ? 'Junte-se à elite dos Personal Trainers.' 
              : `Enviamos um código para ${email}`}
          </Text>
        </View>

        {step === 'register' ? (
          <View style={styles.form}>
            <View style={styles.inputWrapper}>
              <User color="#475569" size={20} style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="Nome Completo" 
                placeholderTextColor="#334155"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Mail color="#475569" size={20} style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="E-mail" 
                placeholderTextColor="#334155"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Lock color="#475569" size={20} style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="Senha" 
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
                placeholder="Confirmar Senha" 
                placeholderTextColor="#334155"
                secureTextEntry={!showPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            <TouchableOpacity 
              style={styles.button} 
              onPress={handleRegister}
              disabled={loading}
            >
              <LinearGradient
                colors={['#3b82f6', '#2563eb']}
                style={styles.gradientButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Criar Conta Grátis</Text>}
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
            
            <TouchableOpacity 
              style={styles.button} 
              onPress={handleVerify}
              disabled={verifying || code.length < 6}
            >
              <LinearGradient
                colors={['#3b82f6', '#2563eb']}
                style={styles.gradientButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {verifying ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Confirmar E-mail</Text>}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleResendCode} style={styles.resendButton}>
              <Text style={styles.resendText}>Não recebeu? <Text style={styles.resendLink}>Reenviar</Text></Text>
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
    padding: 24,
    color: '#fff',
    fontSize: 40,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 8,
  },
  resendButton: { marginTop: 24, alignItems: 'center' },
  resendText: { color: '#94a3b8', fontSize: 14 },
  resendLink: { color: '#3b82f6', fontWeight: 'bold' }
});

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    // Para teste rápido do fluxo de navegação
    if (email === 'aluno' && password === 'aluno') {
       navigation.replace('MainTabs');
       return;
    }

    try {
      // 10.0.2.2 mapeia pro localhost
      const res = await fetch('http://10.0.2.2:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (res.ok) {
        navigation.replace('MainTabs');
      } else {
        // Mock fallback to allow viewing the app without backend running
        Alert.alert('Erro', 'Credenciais inválidas. Use aluno/aluno para entrar na demonstração.');
      }
    } catch (e) {
      Alert.alert('Erro de Conexão', 'Não foi possível conectar. Use aluno/aluno para pular.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logoText}>Fit<Text style={styles.brandText}>Pro</Text> App</Text>
        <Text style={styles.subtitle}>Acesso Exclusivo Aluno</Text>
      </View>

      <View style={styles.formContainer}>
        <TextInput 
          style={styles.input} 
          placeholder="E-mail" 
          placeholderTextColor="#64748b"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput 
          style={styles.input} 
          placeholder="Senha" 
          placeholderTextColor="#64748b"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        
        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Entrar</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 48 },
  logoText: { fontSize: 40, fontWeight: 'bold', color: '#fff' },
  brandText: { color: '#3b82f6' },
  subtitle: { color: '#94a3b8', fontSize: 16, marginTop: 8 },
  formContainer: { width: '100%', gap: 16 },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  button: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

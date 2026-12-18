import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Platform } from 'react-native';
import { Dumbbell, X, LayoutGrid, Apple, TrendingUp, LogOut } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface MenuModalProps {
  visible: boolean;
  onClose: () => void;
  navigation: any;
  currentRoute: string;
}

export default function MenuModal({ visible, onClose, navigation, currentRoute }: MenuModalProps) {
  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove(['token', 'user']);
      onClose();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const navigateTo = (screen: string) => {
    onClose();
    navigation.navigate(screen);
  };

  return (
    <Modal visible={visible} transparent={false} animationType="slide" onRequestClose={onClose}>
      <View style={styles.menuModalContainer}>
        <View style={styles.menuHeader}>
          <View style={styles.topBarLeft}>
            <View style={styles.topBarIcon}><Dumbbell size={18} color="#fff" /></View>
            <Text style={styles.topBarTitle}>Área do <Text style={{ color: '#3b82f6' }}>Aluno</Text></Text>
          </View>
          <TouchableOpacity onPress={onClose}>
            <X size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.menuContent}>
          <TouchableOpacity 
            style={[styles.menuItem, currentRoute === 'Home' && styles.activeMenuItem]} 
            onPress={() => navigateTo('Home')}
          >
            <LayoutGrid size={22} color={currentRoute === 'Home' ? "#fff" : "#64748b"} />
            <Text style={currentRoute === 'Home' ? styles.menuItemText : styles.menuItemTextInactive}>Início</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuItem, currentRoute === 'Treinos' && styles.activeMenuItem]} 
            onPress={() => navigateTo('Treinos')}
          >
            <Dumbbell size={22} color={currentRoute === 'Treinos' ? "#fff" : "#64748b"} />
            <Text style={currentRoute === 'Treinos' ? styles.menuItemText : styles.menuItemTextInactive}>Meu Treino</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuItem, currentRoute === 'Dieta' && styles.activeMenuItem]} 
            onPress={() => navigateTo('Dieta')}
          >
            <Apple size={22} color={currentRoute === 'Dieta' ? "#fff" : "#64748b"} />
            <Text style={currentRoute === 'Dieta' ? styles.menuItemText : styles.menuItemTextInactive}>Minha Dieta</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuItem, currentRoute === 'Evolução' && styles.activeMenuItem]} 
            onPress={() => navigateTo('Evolução')}
          >
            <TrendingUp size={22} color={currentRoute === 'Evolução' ? "#fff" : "#64748b"} />
            <Text style={currentRoute === 'Evolução' ? styles.menuItemText : styles.menuItemTextInactive}>Evolução</Text>
          </TouchableOpacity>

          <View style={{ flex: 1 }} />

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={22} color="#ef4444" />
            <Text style={styles.logoutText}>Sair da Conta</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
  topBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  topBarIcon: { width: 36, height: 36, backgroundColor: '#3b82f6', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  topBarTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  menuContent: { flex: 1, padding: 24, gap: 12 },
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
    marginBottom: 20
  },
  logoutText: { color: '#ef4444', fontSize: 18, fontWeight: 'bold' },
});

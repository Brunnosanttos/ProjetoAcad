import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Dumbbell } from 'lucide-react-native';

interface TopBarProps {
  onMenuPress: () => void;
}

export default function TopBar({ onMenuPress }: TopBarProps) {
  return (
    <View style={styles.topBar}>
      <View style={styles.topBarLeft}>
        <View style={styles.topBarIcon}>
          <Dumbbell size={18} color="#fff" />
        </View>
        <Text style={styles.topBarTitle}>
          Área do <Text style={{ color: '#3b82f6' }}>Aluno</Text>
        </Text>
      </View>
      <TouchableOpacity 
        style={styles.menuButton} 
        onPress={onMenuPress}
      >
        <View style={styles.menuIcon}>
          <View style={styles.menuLine} />
          <View style={[styles.menuLine, { width: 15 }]} />
          <View style={styles.menuLine} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { 
    height: Platform.OS === 'ios' ? 100 : 70, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    paddingTop: Platform.OS === 'ios' ? 40 : 0,
    backgroundColor: '#020617',
    borderBottomWidth: 1, 
    borderBottomColor: '#1e293b50',
    zIndex: 100,
  },
  topBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  topBarIcon: { 
    width: 36, 
    height: 36, 
    backgroundColor: '#3b82f6', 
    borderRadius: 10, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  topBarTitle: { 
    color: '#fff', 
    fontSize: 20, 
    fontWeight: 'bold' 
  },
  menuButton: { 
    flexDirection: 'row', 
    alignItems: 'center',
    padding: 8,
  },
  menuIcon: { gap: 4, alignItems: 'flex-end' },
  menuLine: { width: 22, height: 2, backgroundColor: '#fff', borderRadius: 1 },
});

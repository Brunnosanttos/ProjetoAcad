import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import TopBar from './TopBar';
import MenuModal from './MenuModal';

interface MainLayoutProps {
  children: React.ReactNode;
  navigation: any;
  currentRoute: string;
}

export default function MainLayout({ children, navigation, currentRoute }: MainLayoutProps) {
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <TopBar onMenuPress={() => setMenuVisible(true)} />
      <View style={styles.content}>
        {children}
      </View>
      <MenuModal 
        visible={menuVisible} 
        onClose={() => setMenuVisible(false)} 
        navigation={navigation}
        currentRoute={currentRoute}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  content: {
    flex: 1,
  },
});

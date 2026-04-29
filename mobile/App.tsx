import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import HomeScreen from './src/screens/HomeScreen';
import TreinosScreen from './src/screens/TreinosScreen';
import DietaScreen from './src/screens/DietaScreen';
import EvolucaoScreen from './src/screens/EvolucaoScreen';
import PersonalDashboardScreen from './src/screens/PersonalDashboardScreen';
import AlunoDetailScreen from './src/screens/AlunoDetailScreen';
import AddAlunoScreen from './src/screens/AddAlunoScreen';
import PlanosScreen from './src/screens/PlanosScreen';
import AlunosScreen from './src/screens/AlunosScreen';
import { Home, Dumbbell, Apple, TrendingUp } from 'lucide-react-native';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: '#0f172a', borderTopColor: '#1e293b', height: 65, paddingBottom: 10 },
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: '#64748b',
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Home') return <Home size={size} color={color} />;
          if (route.name === 'Treinos') return <Dumbbell size={size} color={color} />;
          if (route.name === 'Dieta') return <Apple size={size} color={color} />;
          if (route.name === 'Evolução') return <TrendingUp size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Treinos" component={TreinosScreen} />
      <Tab.Screen name="Dieta" component={DietaScreen} />
      <Tab.Screen name="Evolução" component={EvolucaoScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="PersonalDashboard" component={PersonalDashboardScreen} />
          <Stack.Screen name="AlunoDetail" component={AlunoDetailScreen} />
          <Stack.Screen name="AddAluno" component={AddAlunoScreen} />
          <Stack.Screen name="Planos" component={PlanosScreen} />
          <Stack.Screen name="Alunos" component={AlunosScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

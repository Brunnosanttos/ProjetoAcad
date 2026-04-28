import { Platform } from 'react-native';

// Altere para o IP do seu computador se necessrio
const LOCAL_IP = '192.168.1.30'; 

export const API_URL = Platform.OS === 'web' 
  ? 'http://localhost:3001' 
  : `http://${LOCAL_IP}:3001`;

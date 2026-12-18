import { Platform } from 'react-native';

const PROD_API_URL = 'https://apifitpro.jrkrz.xyz';

export const API_URL = Platform.OS === 'web'
  ? 'http://localhost:3001'
  : PROD_API_URL;

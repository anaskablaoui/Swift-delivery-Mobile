import Constants from 'expo-constants';

// Récupération automatique de l'adresse IP du PC
const host = Constants.expoConfig?.hostUri?.split(':')[0];

const API_URL =
    __DEV__ && host && /^\d+\.\d+\.\d+\.\d+$/.test(host)
        ? `http://${host}:3000/api`
        : process.env.EXPO_PUBLIC_API_URL;

export default API_URL;
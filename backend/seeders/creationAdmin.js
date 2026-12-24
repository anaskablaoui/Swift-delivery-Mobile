import axios from 'axios';
import { getAuthData } from './storageService';

// Adresse du backend
const BASE_URL = 'http://172.20.10.10:3000/api';

// Configuration Axios
const api = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    headers: {
        Accept: 'application/json',
    },
});

// Intercepteur des requêtes
api.interceptors.request.use(
    async (config) => {
        try {
            const authData = await getAuthData();

            const token = authData?.accessToken;

            if (!token) {
                throw new Error('Session absente. Reconnectez-vous.');
            }

            // Ajouter le token JWT
            config.headers.Authorization = `Bearer ${token}`;

            console.log('API :', config.url);
            console.log('Méthode :', config.method);
            console.log('Token présent :', !!token);
            console.log('Role :', authData?.user?.role);

            return config;

        } catch (error) {
            console.log('Erreur authentification :', error.message);
            return Promise.reject(error);
        }
    },

    (error) => {
        return Promise.reject(error);
    }
);

// Intercepteur des réponses
api.interceptors.response.use(
    (response) => {
        console.log(
            'API réussie :',
            response.config.url,
            response.status
        );

        return response;
    },

    async (error) => {
        const status = error.response?.status;

        console.log('Erreur API Admin :', {
            url: error.config?.url,
            status: status,
            message: error.message,
            response: error.response?.data,
        });

        switch (status) {
            case 400:
                console.log('Données incorrectes');
                break;

            case 401:
                console.log('Token refusé ou expiré');
                break;

            case 403:
                console.log('Accès non autorisé');
                break;

            case 404:
                console.log('Route API introuvable');
                break;

            case 500:
                console.log('Erreur du serveur');
                break;

            default:
                console.log('Erreur réseau ou requête');
        }

        return Promise.reject(error);
    }
);

export default api;
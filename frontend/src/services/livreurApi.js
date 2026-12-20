import axios from 'axios';
import { getAuthData } from './storageService';
import API_URL from './apiConfig';

const livreurApi = axios.create({
    baseURL: API_URL,
    timeout: 15000,
});

// Ajouter automatiquement le JWT aux requêtes
livreurApi.interceptors.request.use(
    async (config) => {
        const authData = await getAuthData();

        if (!authData?.accessToken) {
            throw new Error('Utilisateur non connecté');
        }

        config.headers.accessToken = authData.accessToken;

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }
);

console.log('API URL :', API_URL);

export default livreurApi;
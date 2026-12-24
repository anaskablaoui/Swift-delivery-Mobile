import axios from 'axios';
import { getAuthData } from './storageService';

const api = axios.create({
    baseURL: 'http://172.20.10.10:3000/api',
    timeout: 15000,
});

// Ajouter automatiquement le token JWT
api.interceptors.request.use(
    async (config) => {

        const authData = await getAuthData();

        console.log('Token présent :', !!authData?.accessToken);
        console.log('Role :', authData?.user?.role);

        if (authData?.accessToken) {

            config.headers.Authorization =
                `Bearer ${authData.accessToken}`;

            console.log('Token ajouté à la requête');

        } else {

            console.log('Aucun token trouvé');

        }

        console.log('API appelée :', config.url);

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Gestion des réponses et des erreurs
api.interceptors.response.use(
    (response) => {

        console.log('API réussie :', response.config.url);

        return response;
    },
    (error) => {

        console.log('Erreur API Admin :', {
            url: error.config?.url,
            status: error.response?.status,
            message: error.response?.data?.message
                || error.message,
        });

        return Promise.reject(error);
    }
);

export default api;
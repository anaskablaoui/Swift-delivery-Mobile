import axios from 'axios';
import API_URL from './apiConfig';

export function createLivreurApi(accessToken) {

    const api = axios.create({

        baseURL: API_URL,

        timeout: 15000

    });

    // Ajouter automatiquement le JWT

    api.interceptors.request.use(config => {

        if (!accessToken) {

            throw new Error('Utilisateur non connecté');

        }

        config.headers.accessToken = accessToken;

        return config;
    });

    return api;
}
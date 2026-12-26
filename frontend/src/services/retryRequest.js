import axios from 'axios';
import { refreshAccessToken } from './refrechAccessToken';
import { getAuthData } from './storageService';

// À mettre dans le catch d'un appel API :
// token expiré (401) -> refresh -> on rejoue la requête, sinon logout.
// Les autres erreurs continuent vers le catch de l'écran.
export const retryRequest = async (error, logout) => {
  if (error.response?.status !== 401) throw error;

  const refreshed = await refreshAccessToken();

  if (!refreshed) {
    // authData devient null -> AppNavigator affiche l'écran de connexion
    await logout();
    throw error;
  }

  const { accessToken } = await getAuthData();

  return axios.request({
    ...error.config,
    headers: { ...error.config.headers, accessToken },
  });
};

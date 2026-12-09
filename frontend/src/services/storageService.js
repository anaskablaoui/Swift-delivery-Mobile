import * as SecureStore from 'expo-secure-store';

const AUTH_KEY = 'auth_data';

export const saveAuthData = async (data) => {
  await SecureStore.setItemAsync(
    AUTH_KEY,
    JSON.stringify(data)
  );
};

export const getAuthData = async () => {
  const data = await SecureStore.getItemAsync(AUTH_KEY);

  return data ? JSON.parse(data) : null;
};

export const removeAuthData = async () => {
  await SecureStore.deleteItemAsync(AUTH_KEY);
};
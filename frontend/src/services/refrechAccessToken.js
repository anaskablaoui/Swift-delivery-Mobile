
import axios from "axios";
import API_URL from "./apiConfig";
import { getAuthData, saveAuthData } from "./storageService";

export const refreshAccessToken = async () => {
    try {
        const authData = await getAuthData();

        if (!authData?.refreshToken) {
            return false;
        }

        const refreshToken = authData.refreshToken;

        const response = await axios.post(
            `${API_URL}/auth/refresh`,
            {},
            {
                headers: { refreshToken }
            }
        );

        await saveAuthData({
            accessToken: response.data.accessToken,
            refreshToken,
            user: response.data.user
        });

        return true;

    } catch (e) {
        console.log("Token invalide, session terminée", e);
        return false;
    }
};

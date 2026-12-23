import React, {
    createContext,
    useContext,
    useState,
    useCallback,
    useMemo
} from 'react';

import { useAuth } from './authContext';

import {
    createLivreurApi
} from '../services/livreurApi';

const LivreurDataContext = createContext(null);

export function LivreurDataProvider({ children }) {

    const { authData } = useAuth();

    const accessToken = authData?.accessToken;

    const [version, setVersion] = useState(0);

    // Créer une instance Axios stable

    const livreurApi = useMemo(() => {

        return createLivreurApi(accessToken);

    }, [accessToken]);

    // Signaler une modification des données

    const invalidateData = useCallback(() => {

        setVersion(previous => previous + 1);

    }, []);

    // Valeur partagée entre les écrans

    const value = useMemo(() => ({

        version,
        invalidateData,
        livreurApi

    }), [
        version,
        invalidateData,
        livreurApi
    ]);

    return (

        <LivreurDataContext.Provider value={value}>

            {children}

        </LivreurDataContext.Provider>

    );
}

export function useLivreurData() {

    const context = useContext(LivreurDataContext);

    if (!context) {

        throw new Error(
            'useLivreurData doit être utilisé dans LivreurDataProvider'
        );
    }

    return context;
}
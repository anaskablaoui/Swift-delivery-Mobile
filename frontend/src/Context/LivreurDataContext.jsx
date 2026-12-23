import React, {
    createContext,
    useContext,
    useState,
    useCallback,
    useMemo
} from 'react';

const LivreurDataContext = createContext(null);

export function LivreurDataProvider({ children }) {

    const [version, setVersion] = useState(0);

    const invalidateData = useCallback(() => {

        setVersion(previous => previous + 1);

    }, []);

    const value = useMemo(() => ({

        version,
        invalidateData

    }), [version, invalidateData]);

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
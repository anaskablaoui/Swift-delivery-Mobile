import {
    useCallback,
    useEffect,
    useState,
    useRef
} from 'react';

import { useIsFocused } from '@react-navigation/native';

export function errorMessage(error) {

    const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.erreur ||
        error.message;

    return typeof msg === 'string'
        ? msg
        : 'Une erreur est survenue.';
}

export default function useLivreurResource(
    fetcher,
    delay = 0,
    {
        refreshOnFocus = true,
        staleTime = 0,
        invalidationVersion = 0
    } = {}
) {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [revision, setRevision] = useState(0);

    const isFocused = useIsFocused();

    const lastSuccess = useRef(null);

    const shouldFetch = !refreshOnFocus || isFocused;

    // Actualisation manuelle

    const refresh = useCallback(() => {

        setLoading(true);

        setRevision(previous => previous + 1);

    }, []);

    // Chargement des données

    useEffect(() => {

        if (!shouldFetch) return;

        const previous = lastSuccess.current;

        // Vérifier la validité des données

        const isFresh =
            previous &&
            previous.fetcher === fetcher &&
            previous.revision === revision &&
            previous.version === invalidationVersion &&
            Date.now() - previous.time < staleTime;

        // Éviter une requête inutile

        if (isFresh) {

            setLoading(false);

            return;
        }

        let active = true;

        const controller = new AbortController();

        setLoading(true);
        setError('');

        const timer = setTimeout(async () => {

            try {

                const result = await fetcher(
                    controller.signal
                );

                if (active) {

                    lastSuccess.current = {

                        fetcher,
                        revision,
                        version: invalidationVersion,
                        time: Date.now()
                    };

                    setData(result);
                }

            } catch (err) {

                if (active) {

                    lastSuccess.current = null;

                    setData(null);
                    setError(errorMessage(err));
                }

            } finally {

                if (active) {

                    setLoading(false);
                }

            }

        }, delay);

        // Nettoyer les requêtes obsolètes

        return () => {

            active = false;

            clearTimeout(timer);

            controller.abort();
        };

    }, [
        fetcher,
        delay,
        revision,
        shouldFetch,
        staleTime,
        invalidationVersion
    ]);

    return {
        data,
        setData,
        loading,
        error,
        refresh
    };
}
import React, {
    useCallback,
    useRef,
    useState
} from 'react';

import {
    Text,
    FlatList,
    Alert
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import MissionOfferCard from '../../Components/Livreur/MissionOfferCard';

import LoadingIndicator, {
    ErrorMessage,
    EmptyState
} from '../../Components/Livreur/LoadingIndicator';

import { ui } from '../../Components/Livreur/theme';

import useLivreurResource, {
    errorMessage
} from '../../hooks/useLivreurResource';

import { useLivreurData } from '../../Context/LivreurDataContext';

const EMPTY_OFFERS = [];

const keyExtractor = offer => String(offer.id);

export default function MissionOffersScreen() {

    const {
        invalidateData,
        livreurApi
    } = useLivreurData();

    const [busy, setBusy] = useState(false);

    const lock = useRef(false);

    // Récupération des offres

    const fetcher = useCallback(async signal => {
        console.log('API : Chargement Offres');

        const response = await livreurApi.get(
            '/mission',
            { signal }
        );

        if (!Array.isArray(response.data)) {

            throw new Error('Format des offres invalide');
        }
         console.log('Nombre d’offres :', response.data.length);


        return response.data.filter(
            offer => offer.commande
        );

    }, [livreurApi]);

    const {
        data,
        setData,
        loading,
        error,
        refresh
    } = useLivreurResource(fetcher);

    // Accepter ou refuser une offre

    const mutate = useCallback(async (id, accept) => {

        if (lock.current) return;

        lock.current = true;

        setBusy(true);

        try {

            if (accept) {

                await livreurApi.patch(
                    `/mission/${id}/validate`,
                    {}
                );

            } else {

                await livreurApi.delete(
                    `/mission/${id}/refuse`
                );
            }

            setData(previous =>
                (previous || []).filter(
                    offer => offer.id !== id
                )
            );

            invalidateData();

            refresh();

            Alert.alert(
                'Succès',
                accept
                    ? 'Mission acceptée.'
                    : 'Offre refusée.'
            );

        } catch (err) {

            Alert.alert(
                'Erreur',
                errorMessage(err)
            );

        } finally {

            lock.current = false;

            setBusy(false);
        }

    }, [
        livreurApi,
        setData,
        invalidateData,
        refresh
    ]);

    // Demander une confirmation

    const confirm = useCallback((id, accept) => {

        Alert.alert(

            accept
                ? 'Accepter la mission'
                : 'Refuser la mission',

            accept
                ? 'Confirmer l’acceptation de cette mission ?'
                : 'Confirmer le refus de cette offre ?',

            [
                {
                    text: 'Annuler',
                    style: 'cancel'
                },

                {
                    text: accept ? 'Accepter' : 'Refuser',

                    style: accept
                        ? 'default'
                        : 'destructive',

                    onPress: () => mutate(id, accept)
                }
            ]

        );

    }, [mutate]);

    // Stabiliser les fonctions transmises aux cartes

    const handleAccept = useCallback(id => {

        confirm(id, true);

    }, [confirm]);

    const handleRefuse = useCallback(id => {

        confirm(id, false);

    }, [confirm]);

    const disabled = busy || loading;

    // Affichage d'une offre

    const renderOffer = useCallback(({ item }) => (

        <MissionOfferCard

            offer={item}

            disabled={disabled}

            onAccept={handleAccept}

            onRefuse={handleRefuse}

        />

    ), [
        disabled,
        handleAccept,
        handleRefuse
    ]);

    return (

        <SafeAreaView
            style={ui.screen}
            edges={['top', 'left', 'right']}
        >

            <Text style={ui.title}>
                Offres de mission
            </Text>

            <ErrorMessage
                message={error}
                onRetry={refresh}
            />

            {loading && data === null ? (

                <LoadingIndicator />

            ) : (

                <FlatList

                    data={data || EMPTY_OFFERS}

                    keyExtractor={keyExtractor}

                    contentContainerStyle={ui.list}

                    refreshing={loading}

                    onRefresh={refresh}

                    renderItem={renderOffer}

                    extraData={disabled}

                    ListEmptyComponent={
                        !error && !loading
                            ? <EmptyState message="Aucune offre de mission disponible" />
                            : null
                    }

                />

            )}

        </SafeAreaView>

    );
}
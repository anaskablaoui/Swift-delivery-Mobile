import React, {
    useCallback,
    useState,
    useRef
} from 'react';

import {
    View,
    Text,
    ScrollView,
    RefreshControl,
    Alert
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import DeliveryInfoCard from '../../Components/Livreur/DeliveryInfoCard';

import ContactCard from '../../Components/Livreur/ContactCard';

import MissionProgress from '../../Components/Livreur/MissionProgress';

import MissionActions, {
    MISSION_ACTIONS
} from '../../Components/Livreur/MissionActions';

import LoadingIndicator, {
    ErrorMessage
} from '../../Components/Livreur/LoadingIndicator';

import { colors, ui } from '../../Components/Livreur/theme';

import useLivreurResource, {
    errorMessage
} from '../../hooks/useLivreurResource';
import { useLivreurData } from '../../Context/LivreurDataContext';

export default function MissionScreen({ route }) {
    const { invalidateData, livreurApi } = useLivreurData();

    const { id } = route.params ?? {};

    const [busy, setBusy] = useState(false);

    const lock = useRef(false);

    // Récupérer les données de la commande

    const fetcher = useCallback(async signal => {

        if (id == null) {
            throw new Error('Identifiant manquant');
        }

        const response = await livreurApi.get(
            `/commandes/${id}`,
            { signal }
        );

        return response.data;

    }, [id, livreurApi]);

    const {
        data: order,
        loading,
        error,
        refresh
    } = useLivreurResource(fetcher);

    // Passer au prochain statut

    async function advanceMission(expectedStatus) {

        if (lock.current) return;

        lock.current = true;

        setBusy(true);

        try {

            // Vérifier que le statut n'a pas changé

            const current = await livreurApi.get(
                `/commandes/${id}`
            );

            if (current.data.Statut !== expectedStatus) {

                Alert.alert(
                    'Mission actualisée',
                    'Le statut a changé. Vérifie la nouvelle progression.'
                );

                return;
            }

            // Le backend détermine le prochain statut

            await livreurApi.put(
                `/commandes/mission/${id}`,
                {}
            );

            Alert.alert(
                'Succès',
                'Statut de la mission mis à jour.'
            );

        } catch (err) {

            Alert.alert(
                'Erreur',
                errorMessage(err) +
                '\nVérifie le statut avant de réessayer.'
            );

       } finally {

           invalidateData();

           refresh();

           lock.current = false;

           setBusy(false);
     }
    }

    // Demander une confirmation

    function confirmAction() {

        if (busy || loading || !order) return;

        const action = MISSION_ACTIONS[order.Statut];

        if (!action) return;

        Alert.alert(

            action.label,

            action.confirmation,

            [
                {
                    text: 'Annuler',
                    style: 'cancel'
                },

                {
                    text: 'Confirmer',
                    onPress: () =>
                        advanceMission(order.Statut)
                }
            ]
        );
    }

    return (

        <SafeAreaView
            style={ui.screen}
            edges={['left', 'right']}
        >

            <ScrollView

                contentContainerStyle={[
                    ui.list,
                    { paddingTop: 16 }
                ]}

                refreshControl={

                    <RefreshControl
                        refreshing={loading && !!order}
                        onRefresh={refresh}
                        colors={[colors.primary]}
                    />

                }

            >

                <ErrorMessage
                    message={error}
                    onRetry={refresh}
                />

                {loading && !order ? (

                    <LoadingIndicator />

                ) : order ? (

                    <>

                        <DeliveryInfoCard order={order} />

                        <MissionActions
                            status={order.Statut}
                            busy={busy || loading || !!error}
                            onAction={confirmAction}
                        />

                        <MissionProgress
                            status={order.Statut}
                        />

                        <ContactCard
                            title="Point de retrait"
                            name={order.nom_retrait}
                            address={order.adresse_retrait}
                            phone={order.telephone_retrait}
                        />

                        <ContactCard
                            title="Point de livraison"
                            name={order.nom_livraison}
                            address={order.adresse_livraison}
                            phone={order.telephone_livraison}
                        />

                        <View style={ui.card}>

                            <Text style={ui.heading}>
                                Instructions spéciales
                            </Text>

                            <View style={ui.divider} />

                            <Text style={ui.value}>

                                {order.instructionSpecial ||
                                    'Aucune instruction spéciale'}

                            </Text>

                        </View>

                        

                    </>

                ) : null}

            </ScrollView>

        </SafeAreaView>

    );
}
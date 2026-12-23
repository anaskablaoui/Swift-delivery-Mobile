import React, { useCallback } from 'react';

import {
    View,
    Text,
    ScrollView,
    RefreshControl
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { FileText } from 'lucide-react-native';

import ContactCard from '../../Components/Livreur/ContactCard';

import DeliveryInfoCard from '../../Components/Livreur/DeliveryInfoCard';

import LoadingIndicator, {
    ErrorMessage
} from '../../Components/Livreur/LoadingIndicator';

import { colors, ui } from '../../Components/Livreur/theme';

import useLivreurResource from '../../hooks/useLivreurResource';


import {
    MissionEntryButton
} from '../../Components/Livreur/MissionActions';
import { useLivreurData } from '../../Context/LivreurDataContext';

export default function DeliveryDetailsScreen({ route, navigation }) {

    const { livreurApi } = useLivreurData();

    // Récupération de l'identifiant de la commande

    const { id } = route.params ?? {};

    // Récupération des détails depuis le backend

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

                        {/* Informations générales */}

                        <DeliveryInfoCard order={order} />

                        {/* Point de retrait */}

                        <ContactCard

                            title="Point de retrait"

                            name={order.nom_retrait}

                            address={order.adresse_retrait}

                            phone={order.telephone_retrait}

                        />

                        {/* Point de livraison */}

                        <ContactCard

                            title="Point de livraison"

                            name={order.nom_livraison}

                            address={order.adresse_livraison}

                            phone={order.telephone_livraison}

                        />

                        {/* Instructions spéciales */}

                        <View style={ui.card}>

                            <View style={ui.row}>

                                <FileText
                                    color={colors.primary}
                                    size={22}
                                />

                                <Text style={ui.heading}>
                                    Instructions spéciales
                                </Text>

                            </View>

                            <View style={ui.divider} />

                            <Text style={ui.value}>

                                {order.instructionSpecial ||
                                    'Aucune instruction spéciale'}

                            </Text>

                                                </View>

                        {/* Démarrer ou continuer la mission */}

                        <MissionEntryButton
                            status={order.Statut}
                            onPress={() =>
                                navigation.navigate('Mission', {
                                    id: order.id
                                })
                            }
                        />

                    </>

                ) : null}

            </ScrollView>

        </SafeAreaView>
    );
}
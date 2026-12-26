import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl,TouchableOpacity } from 'react-native';
import { FileText } from 'lucide-react-native';
import ContactCard from '../../Components/Livreur/ContactCard';
import DeliveryInfoCard from '../../Components/Livreur/DeliveryInfoCard';
import LoadingIndicator, { ErrorMessage } from '../../Components/Livreur/LoadingIndicator';
import { MissionEntryButton } from '../../Components/Livreur/MissionActions';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import { useLivreurData } from '../../Context/LivreurDataContext';

import API_URL from '../../services/apiConfig';
import styles, { colors } from './styles';
import { errorMessage } from '../../utils/errorMessage';

export default function DeliveryDetailsScreen({ route, navigation }) {
  const { authData, logout } = useAuth();
  const accessToken = authData?.accessToken;
  const { id } = route.params ?? {};
  const { version } = useLivreurData();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshIndex, setRefreshIndex] = useState(0);
  // Réinitialisation si le compte ou la ressource change.
  useEffect(() => {
    setOrder(null);
  }, [accessToken, id]);

  // Requête au montage, si les dépendances changent ou lors d'une actualisation.
  useEffect(() => {
    if (!accessToken || id == null) {
      setOrder(null);
      setError('Utilisateur non connecté ou identifiant manquant');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');

    axios.get(`${API_URL}/commandes/${id}`, {
      headers: { accessToken },
      signal: controller.signal,
    }).catch((e) => retryRequest(e, logout))
      .then((response) => {
        if (controller.signal.aborted) return;
        setOrder(response.data);
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        setError(errorMessage(e));
        console.log('Status HTTP :', e.response?.status);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => {

      controller.abort();
    };
  }, [accessToken, id, version, refreshIndex]);

  const refresh = () => setRefreshIndex(previous => previous + 1);

  return (
    <SafeAreaView style={[styles.container, styles.screenPadding]} edges={['left', 'right']}>
      <ScrollView contentContainerStyle={[styles.list, styles.detailList]}
        refreshControl={<RefreshControl refreshing={loading && !!order}
          onRefresh={refresh} colors={[colors.primary]} />}>
        <ErrorMessage message={error} onRetry={refresh} />
        {loading && !order ? <LoadingIndicator /> : order ? (
          <>
          {/* Segmented Switcher: Information / Suivre (Active) */}
        <View style={styles.segmentContainer}>
                    <TouchableOpacity
                      style={[styles.segmentBtn, styles.segmentBtnActive]}
                      activeOpacity={0.85}
                    >
                      <Text style={[styles.segmentText, styles.segmentTextActive]}>
                        Information
                      </Text>
                    </TouchableOpacity>
        
                    <TouchableOpacity
                      style={styles.segmentBtn}
                      activeOpacity={0.85}
                      onPress={() =>
                        navigation?.replace('Mission', {
                          id: order?.id,
                          title: `Commande #${order?.id}`,
                          status: order?.Statut,
                        })
                      }
                    >
                      <Text style={styles.segmentText}>Suivre</Text>
                    </TouchableOpacity>
                  </View>

            <DeliveryInfoCard order={order} />
            <ContactCard title="Point de retrait"
              name={order.nom_retrait}
              address={order.adresse_retrait}
              phone={order.telephone_retrait} />
            <ContactCard title="Point de livraison"
              name={order.nom_livraison}
              address={order.adresse_livraison}
              phone={order.telephone_livraison} />
            <View style={styles.card}>
              <View style={styles.row}>
                <FileText color={colors.primary} size={22} />
                <Text style={styles.heading}>Instructions spéciales</Text>
              </View>
              <View style={styles.divider} />
              <Text style={styles.value}>{order.instructionSpecial || 'Aucune instruction spéciale'}</Text>
            </View>
            {!error && !loading && <MissionEntryButton status={order.Statut}
              onPress={() => navigation.navigate('Mission', { id: order.id })} />}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

import React, { useEffect, useState, useRef } from 'react';
import { View, Text, ScrollView, RefreshControl, Alert } from 'react-native';
import { FileText } from 'lucide-react-native';
import ContactCard from '../../Components/Livreur/ContactCard';
import DeliveryInfoCard from '../../Components/Livreur/DeliveryInfoCard';
import LoadingIndicator, { ErrorMessage } from '../../Components/Livreur/LoadingIndicator';
import MissionProgress from '../../Components/Livreur/MissionProgress';
import MissionActions, { MISSION_ACTIONS } from '../../Components/Livreur/MissionActions';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { useLivreurData } from '../../Context/LivreurDataContext';
import API_URL from '../../services/apiConfig';
import styles, { colors } from './styles';
import { errorMessage } from '../../utils/errorMessage';

export default function MissionScreen({ route }) {
  const { authData } = useAuth();
  const accessToken = authData?.accessToken;
  const { id } = route.params ?? {};
  const { version, invalidateData } = useLivreurData();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    setOrder(null);
  }, [accessToken, id]);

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
    })
      .then(response => {
        if (controller.signal.aborted) return;
        setOrder(response.data);
      })
      .catch(e => {
        if (controller.signal.aborted) return;
        setError(errorMessage(e));
        console.log('Status HTTP :', e.response?.status);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [accessToken, id, version, refreshIndex]);

  const refresh = () => setRefreshIndex(previous => previous + 1);

  const advanceMission = async (expectedStatus) => {
    if (lock.current || !accessToken || id == null) return;
    lock.current = true;
    setBusy(true);

    try {
      // Vérifier le statut actuel avant de demander une transition.
      const response = await axios.get(`${API_URL}/commandes/${id}`, {
        headers: { accessToken },
      });

      if (response.data.Statut !== expectedStatus) {
        setOrder(response.data);
        Alert.alert('Mission actualisée', 'Le statut a changé. Vérifie la nouvelle progression.');
        return;
      }

      await axios.put(`${API_URL}/commandes/mission/${id}`, {}, {
        headers: { accessToken },
      });

      Alert.alert('Succès', 'Statut de la mission mis à jour.');
    } catch (e) {
      Alert.alert('Erreur', errorMessage(e) + '\nVérifie le statut avant de réessayer.');
    } finally {
      setLoading(true);
      invalidateData();
      lock.current = false;
      setBusy(false);
    }
  };

  const confirmAction = () => {
    if (busy || loading || error || !order) return;
    const action = MISSION_ACTIONS[order.Statut];
    if (!action) return;

    Alert.alert(action.label, action.confirmation, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Confirmer', onPress: () => advanceMission(order.Statut) },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, styles.screenPadding]} edges={['left', 'right']}>
      <ScrollView contentContainerStyle={[styles.list, styles.detailList]}
        refreshControl={<RefreshControl refreshing={loading && !!order}
          onRefresh={refresh} colors={[colors.primary]} />}>
        <ErrorMessage message={error} onRetry={refresh} />
        {loading && !order ? <LoadingIndicator /> : order ? (
          <>
            <DeliveryInfoCard order={order} />
            <MissionActions status={order.Statut} busy={busy || loading || !!error} onAction={confirmAction} />
            <MissionProgress status={order.Statut} />
            <ContactCard title="Point de retrait"
              name={order.nom_retrait} address={order.adresse_retrait}
              phone={order.telephone_retrait} />
            <ContactCard title="Point de livraison"
              name={order.nom_livraison} address={order.adresse_livraison}
              phone={order.telephone_livraison} />
            <View style={styles.card}>
              <View style={styles.row}>
                <FileText color={colors.primary} size={22} />
                <Text style={styles.heading}>Instructions spéciales</Text>
              </View>
              <View style={styles.divider} />
              <Text style={styles.value}>{order.instructionSpecial || 'Aucune instruction spéciale'}</Text>
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
